"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchRemindersSchema = exports.detailReminderSchema = exports.deleteReminderSchema = exports.updateReminderSchema = exports.createReminderSchema = void 0;
const zod_1 = require("zod");
exports.createReminderSchema = zod_1.z.object({
    body: zod_1.z.object({
        text_input: zod_1.z.string(),
    }),
});
exports.updateReminderSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string(),
    }),
    body: zod_1.z.object({
        event: zod_1.z.string().optional(),
        start_time: zod_1.z.string().optional(),
        end_time: zod_1.z.string().optional(),
        location: zod_1.z.string().optional(),
        reminder_minutes: zod_1.z.number().optional(),
    }),
});
exports.deleteReminderSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string(),
    }),
});
exports.detailReminderSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string(),
    }),
});
exports.searchRemindersSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.string(),
        limit: zod_1.z.string(),
        range: zod_1.z
            .enum(["today", "this_week", "this_month", "all_time"])
            .default("all_time"),
        s: zod_1.z.string().optional(),
    }),
});
