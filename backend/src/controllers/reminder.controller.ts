// Controller chịu trách nhiệm nhận request HTTP và gọi xuống ReminderService
import { RequestHandler } from "express";
import {
  CreateReminderBodyDto,
  SearchRemindersQueryDto,
  UpdateReminderBodyDto,
  UpdateReminderParamsDto,
} from "../dto/reminder.dto";
import {
  Error,
  Reminder,
  RemindersResultData,
  RestApiResponse,
} from "../shared/types";
import { ReminderService } from "../services/reminder.service";

export class ReminderController {
  // Inject ReminderService thông qua constructor để dễ test và tái sử dụng
  constructor(private readonly service: ReminderService) {}

  // Handler tạo mới reminder từ câu tiếng Việt tự nhiên của người dùng
  handleCreateReminder: RequestHandler<
    {},
    RestApiResponse<Reminder | null, Error>,
    CreateReminderBodyDto
  > = async (req, res, next) => {
    try {
      // Lấy text_input từ body để gửi xuống LLM workflow xử lý
      const { text_input } = req.body;
      const result = await this.service.handleCreateReminderService(text_input);
      return res.status(result.status).json(result);
    } catch (error) {
      return next(error);
    }
  };

  // Handler cập nhật reminder theo id, nhận phần dữ liệu cần sửa từ body
  handleUpdateReminder: RequestHandler<
    UpdateReminderParamsDto,
    RestApiResponse<{ message: string } | null, Error>,
    UpdateReminderBodyDto
  > = async (req, res, next) => {
    try {
      // id từ params luôn là string, cần chuyển sang number
      const id = Number(req.params.id);
      const body = req.body;
      const result = await this.service.handleUpdateReminderService(id, body);
      return res.status(result.status).json(result);
    } catch (error) {
      next(error);
    }
  };

  // Handler xóa reminder theo id
  handleDeleteReminder: RequestHandler<
    UpdateReminderParamsDto,
    RestApiResponse<{ message: string } | null, Error>,
    UpdateReminderBodyDto
  > = async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const result = await this.service.handleDeleteReminderService(id);
      return res.status(result.status).json(result);
    } catch (error) {
      next(error);
    }
  };

  // Handler lấy chi tiết 1 reminder theo id
  handleDetailReminder: RequestHandler<
    UpdateReminderParamsDto,
    RestApiResponse<Reminder | null, Error>
  > = async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const result = await this.service.handleDetailReminderService(id);
      return res.status(result.status).json(result);
    } catch (error) {
      next(error);
    }
  };

  // Handler tìm kiếm + phân trang danh sách reminder theo từ khóa & khoảng thời gian
  handleSearchReminders: RequestHandler<
    {},
    RestApiResponse<RemindersResultData, Error>,
    {},
    SearchRemindersQueryDto
  > = async (req, res, next) => {
    try {
      // s: từ khóa tìm kiếm, range: khoảng thời gian lọc (today/this_week/...)
      const { s, range } = req.query;
      // Nếu không truyền page/limit thì dùng giá trị mặc định
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      // Gom các tham số filter lại để truyền xuống service
      const optionFilters = {
        s,
        range: range || "all_time",
      };
      const result = await this.service.handleSearchRemindersService(
        page,
        limit,
        optionFilters
      );

      return res.status(result.status).json(result);
    } catch (error) {
      next(error);
    }
  };
}
