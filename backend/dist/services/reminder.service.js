"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReminderService = void 0;
const typeorm_1 = require("typeorm");
const workflow_1 = __importDefault(require("../langgraph/workflow"));
const types_1 = require("../shared/types");
const reminder_mapper_1 = require("../mapper/reminder.mapper");
const utils_1 = require("../utils/utils");
class ReminderService {
    constructor(repo) {
        this.repo = repo;
    }
    handleCreateReminderService(text_input) {
        return __awaiter(this, void 0, void 0, function* () {
            const res = yield workflow_1.default.invoke({ text_input });
            if (!res.ready && res.error && !res.final_result)
                throw res.error;
            const createdReminder = this.repo.create(res.final_result);
            const newReminder = yield this.repo.save(createdReminder);
            return {
                success: true,
                status: types_1.HttpStatusCode.CREATED,
                data: reminder_mapper_1.ReminderMapper.toDomain(newReminder),
                error: null,
            };
        });
    }
    handleUpdateReminderService(reminderId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            const exists = yield this.repo.findOne({ where: { id: reminderId } });
            if (!exists) {
                const error = {
                    success: false,
                    code: types_1.HttpStatusCode.NOT_FOUND,
                    details: ["Reminder not found"],
                };
                throw error;
            }
            yield this.repo.update(reminderId, body);
            return {
                success: true,
                status: types_1.HttpStatusCode.OK,
                data: { message: "Reminder updated successfully" },
                error: null,
            };
        });
    }
    handleDeleteReminderService(reminderId) {
        return __awaiter(this, void 0, void 0, function* () {
            const exists = yield this.repo.findOne({ where: { id: reminderId } });
            if (!exists) {
                const error = {
                    success: false,
                    code: types_1.HttpStatusCode.NOT_FOUND,
                    details: ["Reminder not found"],
                };
                throw error;
            }
            yield this.repo.delete(reminderId);
            return {
                success: true,
                status: types_1.HttpStatusCode.OK,
                data: { message: "Reminder deleted successfully" },
                error: null,
            };
        });
    }
    handleDetailReminderService(reminderId) {
        return __awaiter(this, void 0, void 0, function* () {
            const exists = yield this.repo.findOne({ where: { id: reminderId } });
            if (!exists) {
                const error = {
                    success: false,
                    code: types_1.HttpStatusCode.NOT_FOUND,
                    details: ["Reminder not found"],
                };
                throw error;
            }
            return {
                success: true,
                status: types_1.HttpStatusCode.OK,
                data: reminder_mapper_1.ReminderMapper.toDomain(exists),
                error: null,
            };
        });
    }
    handleSearchRemindersService(page, limit, options) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            page = Math.max(1, page);
            limit = Math.max(1, limit);
            const skip = (page - 1) * limit;
            const builder = this.repo.createQueryBuilder("r");
            const search = (_a = options.s) === null || _a === void 0 ? void 0 : _a.trim();
            if (search) {
                builder.where("(LOWER(r.event) LIKE LOWER(:s) OR LOWER(r.location) LIKE LOWER(:s))", { s: `%${search}%` });
            }
            if (options.range && options.range !== "all_time") {
                const rangeResult = (0, utils_1.getDateRangeForFilter)(options.range);
                console.log("Range Result:", rangeResult);
                if (rangeResult) {
                    const { from, to } = rangeResult;
                    if (search) {
                        // Nếu đã có điều kiện search, dùng andWhere
                        builder.andWhere("r.start_time BETWEEN :from AND :to", { from, to });
                    }
                    else {
                        // Nếu chưa có điều kiện nào, dùng where
                        builder.where("r.start_time BETWEEN :from AND :to", { from, to });
                    }
                }
            }
            builder.skip(skip).take(limit).orderBy("r.start_time", "ASC");
            const [reminders, total] = yield builder.getManyAndCount();
            return {
                success: true,
                status: types_1.HttpStatusCode.OK,
                data: { reminders: reminders.map(reminder_mapper_1.ReminderMapper.toDomain), page, total },
                error: null,
            };
        });
    }
    handleGetDueRemindersService() {
        return __awaiter(this, void 0, void 0, function* () {
            const reminders = yield this.repo.find({
                where: { is_notified: false },
            });
            const dueReminders = reminders.filter((r) => (0, utils_1.calculateTheNotificationDueTime)(r.start_time, r.reminder_minutes));
            if (dueReminders.length === 0) {
                return [];
            }
            const ids = dueReminders.map((r) => r.id);
            yield this.repo.update({ id: (0, typeorm_1.In)(ids) }, { is_notified: true });
            return dueReminders.map(reminder_mapper_1.ReminderMapper.toDomain);
        });
    }
}
exports.ReminderService = ReminderService;
