"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReminderMapper = void 0;
class ReminderMapper {
    static toDomain(entity) {
        const reminder = {
            event: entity.event,
            start_time: entity.start_time,
            end_time: entity.end_time,
            location: entity.location,
            reminder_minutes: entity.reminder_minutes,
        };
        return Object.assign({ id: entity.id, is_notified: entity.is_notified }, reminder);
    }
}
exports.ReminderMapper = ReminderMapper;
