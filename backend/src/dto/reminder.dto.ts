// Định nghĩa schema validate request cho các API reminder bằng Zod
import { z } from "zod";
import { ParsedQs } from "qs";

// Schema validate body khi tạo mới reminder: chỉ yêu cầu text_input là chuỗi
export const createReminderSchema = z.object({
  body: z.object({
    text_input: z.string(),
  }),
});

// Schema validate params + body khi cập nhật reminder theo id
export const updateReminderSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
  body: z.object({
    event: z.string().optional(),
    start_time: z.string().optional(),
    end_time: z.string().optional(),
    location: z.string().optional(),
    reminder_minutes: z.number().optional(),
  }),
});

// Schema validate params khi xóa reminder
export const deleteReminderSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
});

// Schema validate params khi lấy chi tiết reminder
export const detailReminderSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
});

// Schema validate query string khi tìm kiếm reminder (phân trang + khoảng thời gian)
export const searchRemindersSchema = z.object({
  query: z.object({
    page: z.string(),
    limit: z.string(),
    range: z
      .enum(["today", "this_week", "this_month", "all_time"])
      .default("all_time"),
    s: z.string().optional(),
  }),
});

// Kiểu TypeScript cho body tạo mới reminder
export type CreateReminderBodyDto = z.infer<
  typeof createReminderSchema
>["body"];
// Kiểu TypeScript cho body cập nhật reminder
export type UpdateReminderBodyDto = z.infer<
  typeof updateReminderSchema
>["body"];
export type UpdateReminderParamsDto = z.infer<
  typeof updateReminderSchema
>["params"];
export type DeleteReminderParamsDto = z.infer<
  typeof deleteReminderSchema
>["params"];
export type DetailReminderParamsDto = z.infer<
  typeof detailReminderSchema
>["params"];
export type SearchRemindersQueryBase = z.infer<
  typeof searchRemindersSchema
>["query"];

export interface SearchRemindersQueryDto
  extends SearchRemindersQueryBase,
    ParsedQs {}
