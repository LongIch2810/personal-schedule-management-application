// Service xử lý nghiệp vụ liên quan đến Reminder (CRUD, search, nhắc nhở đến hạn)
import { In, Repository } from "typeorm";
import workflowGraph from "../langgraph/workflow";
import {
  Error,
  HttpStatusCode,
  Reminder,
  RemindersResultData,
  RestApiResponse,
  SearchFilters,
} from "../shared/types";
import { Reminder as ReminderEntity } from "../entities/reminder.entity";
import { ReminderMapper } from "../mapper/reminder.mapper";
import {
  calculateTheNotificationDueTime,
  getDateRangeForFilter,
} from "../utils/utils";

export class ReminderService {
  // Repository của TypeORM làm việc trực tiếp với bảng reminders
  constructor(private readonly repo: Repository<ReminderEntity>) {}

  // Tạo mới reminder từ text_input (câu tiếng Việt tự nhiên)
  async handleCreateReminderService(
    text_input: string
  ): Promise<RestApiResponse<Reminder | null, Error>> {
    // Gọi workflow LLM để tiền xử lý, trích xuất event, thời gian, địa điểm,...
    const res = await workflowGraph.invoke({ text_input });
    // Nếu workflow báo lỗi hoặc chưa sẵn sàng mà không có kết quả cuối cùng -> ném lỗi
    if (!res.ready && res.error && !res.final_result) throw res.error;
    // Map kết quả cuối cùng sang entity và lưu vào DB
    const createdReminder = this.repo.create(res.final_result!);
    const newReminder = await this.repo.save(createdReminder);
    return {
      success: true,
      status: HttpStatusCode.CREATED,
      data: ReminderMapper.toDomain(newReminder),
      error: null,
    };
  }

  async handleUpdateReminderService(
    reminderId: number,
    body: Partial<Reminder>
  ): Promise<RestApiResponse<{ message: string } | null, Error>> {
    // Kiểm tra reminder có tồn tại hay không trước khi cập nhật
    const exists = await this.repo.findOne({ where: { id: reminderId } });
    if (!exists) {
      const error: Error = {
        success: false,
        code: HttpStatusCode.NOT_FOUND,
        details: ["Reminder not found"],
      };
      throw error;
    }
    // Cập nhật các trường được truyền lên (partial update)
    await this.repo.update(reminderId, body);
    return {
      success: true,
      status: HttpStatusCode.OK,
      data: { message: "Reminder updated successfully" },
      error: null,
    };
  }

  async handleDeleteReminderService(
    reminderId: number
  ): Promise<RestApiResponse<{ message: string } | null, Error>> {
    // Tương tự update: kiểm tra tồn tại trước khi xóa
    const exists = await this.repo.findOne({ where: { id: reminderId } });
    if (!exists) {
      const error: Error = {
        success: false,
        code: HttpStatusCode.NOT_FOUND,
        details: ["Reminder not found"],
      };
      throw error;
    }
    await this.repo.delete(reminderId);
    return {
      success: true,
      status: HttpStatusCode.OK,
      data: { message: "Reminder deleted successfully" },
      error: null,
    };
  }

  async handleDetailReminderService(
    reminderId: number
  ): Promise<RestApiResponse<Reminder | null, Error>> {
    // Lấy chi tiết 1 reminder, nếu không có thì ném lỗi NOT_FOUND
    const exists = await this.repo.findOne({ where: { id: reminderId } });
    if (!exists) {
      const error: Error = {
        success: false,
        code: HttpStatusCode.NOT_FOUND,
        details: ["Reminder not found"],
      };
      throw error;
    }
    return {
      success: true,
      status: HttpStatusCode.OK,
      data: ReminderMapper.toDomain(exists),
      error: null,
    };
  }

  async handleSearchRemindersService(
    page: number,
    limit: number,
    options: SearchFilters
  ): Promise<RestApiResponse<RemindersResultData, Error>> {
    // Đảm bảo page/limit luôn >= 1
    page = Math.max(1, page);
    limit = Math.max(1, limit);
    // Tính offset cho phân trang
    const skip = (page - 1) * limit;
    // Query builder cho phép build điều kiện linh hoạt
    const builder = this.repo.createQueryBuilder("r");

    // Tìm kiếm theo event hoặc location (không phân biệt hoa thường)
    const search = options.s?.trim();
    if (search) {
      builder.where(
        "(LOWER(r.event) LIKE LOWER(:s) OR LOWER(r.location) LIKE LOWER(:s))",
        { s: `%${search}%` }
      );
    }

    if (options.range && options.range !== "all_time") {
      // Tính khoảng thời gian from/to tương ứng today/this_week/this_month
      const rangeResult = getDateRangeForFilter(options.range);
      console.log("Range Result:", rangeResult);
      if (rangeResult) {
        const { from, to } = rangeResult;
        if (search) {
          // Nếu đã có điều kiện search, dùng andWhere để kết hợp
          builder.andWhere("r.start_time BETWEEN :from AND :to", { from, to });
        } else {
          // Nếu chưa có điều kiện nào, dùng where khởi tạo
          builder.where("r.start_time BETWEEN :from AND :to", { from, to });
        }
      }
    }

    // Áp dụng phân trang và sắp xếp tăng dần theo thời gian bắt đầu
    builder.skip(skip).take(limit).orderBy("r.start_time", "ASC");
    const [reminders, total] = await builder.getManyAndCount();
    return {
      success: true,
      status: HttpStatusCode.OK,
      data: { reminders: reminders.map(ReminderMapper.toDomain), page, total },
      error: null,
    };
  }

  async handleGetDueRemindersService(): Promise<Reminder[]> {
    // Lấy tất cả reminder chưa được thông báo
    const reminders: ReminderEntity[] = await this.repo.find({
      where: { is_notified: false },
    });

    // Lọc ra những reminder đã đến thời điểm cần nhắc (dựa trên start_time & reminder_minutes)
    const dueReminders = reminders.filter((r) =>
      calculateTheNotificationDueTime(r.start_time, r.reminder_minutes)
    );

    if (dueReminders.length === 0) {
      return [];
    }

    // Lấy danh sách id để đánh dấu là đã thông báo, tránh emit trùng lặp
    const ids = dueReminders.map((r) => r.id);

    await this.repo.update({ id: In(ids) }, { is_notified: true });
    return dueReminders.map(ReminderMapper.toDomain);
  }
}
