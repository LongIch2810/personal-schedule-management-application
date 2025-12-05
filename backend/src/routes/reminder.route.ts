// Định nghĩa các route HTTP cho tài nguyên reminder và gắn với controller + middleware validate
import { Router } from "express";
import { ReminderController } from "../controllers/reminder.controller";
import { validate } from "../middlewares/validate.middleware";
import {
  createReminderSchema,
  deleteReminderSchema,
  detailReminderSchema,
  searchRemindersSchema,
  updateReminderSchema,
} from "../dto/reminder.dto";
export const createReminderRoute = (controller: ReminderController) => {
  // Sử dụng Router riêng để dễ mount dưới prefix (ví dụ /api/v1/reminders)
  const router = Router();

  // Tạo mới reminder từ câu tiếng Việt tự nhiên, validate body trước khi vào controller
  router.post(
    "/",
    validate(createReminderSchema),
    controller.handleCreateReminder
  );

  // Tìm kiếm + phân trang reminder theo query string (s, range, page, limit)
  router.get(
    "/search",
    validate(searchRemindersSchema),
    controller.handleSearchReminders
  );

  // Lấy chi tiết 1 reminder theo id
  router.get(
    "/:id",
    validate(detailReminderSchema),
    controller.handleDetailReminder
  );

  // Cập nhật reminder theo id, validate params + body
  router.patch(
    "/:id",
    validate(updateReminderSchema),
    controller.handleUpdateReminder
  );

  // Xóa reminder theo id, validate params trước khi xóa
  router.delete(
    "/:id",
    validate(deleteReminderSchema),
    controller.handleDeleteReminder
  );

  return router;
};
