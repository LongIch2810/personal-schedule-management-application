// Mapper chuyển đổi giữa entity (ORM) và kiểu domain dùng trong API
import { Reminder as ReminderEntity } from "../entities/reminder.entity";
import { Reminder } from "../shared/types";

export class ReminderMapper {
  // Chuyển entity từ DB sang kiểu domain Reminder (thêm id & is_notified)
  static toDomain(
    entity: ReminderEntity
  ): { id: number; is_notified: boolean } & Reminder {
    const reminder: Reminder = {
      event: entity.event,
      start_time: entity.start_time,
      end_time: entity.end_time,
      location: entity.location,
      reminder_minutes: entity.reminder_minutes,
    };
    return { id: entity.id, is_notified: entity.is_notified, ...reminder };
  }
}
