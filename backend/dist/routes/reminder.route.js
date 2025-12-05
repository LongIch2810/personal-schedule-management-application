"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReminderRoute = void 0;
const express_1 = require("express");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const reminder_dto_1 = require("../dto/reminder.dto");
const createReminderRoute = (controller) => {
    const router = (0, express_1.Router)();
    router.post("/", (0, validate_middleware_1.validate)(reminder_dto_1.createReminderSchema), controller.handleCreateReminder);
    router.get("/search", (0, validate_middleware_1.validate)(reminder_dto_1.searchRemindersSchema), controller.handleSearchReminders);
    router.get("/:id", (0, validate_middleware_1.validate)(reminder_dto_1.detailReminderSchema), controller.handleDetailReminder);
    router.patch("/:id", (0, validate_middleware_1.validate)(reminder_dto_1.updateReminderSchema), controller.handleUpdateReminder);
    router.delete("/:id", (0, validate_middleware_1.validate)(reminder_dto_1.deleteReminderSchema), controller.handleDeleteReminder);
    return router;
};
exports.createReminderRoute = createReminderRoute;
