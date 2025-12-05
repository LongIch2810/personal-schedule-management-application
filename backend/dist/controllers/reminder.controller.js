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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReminderController = void 0;
class ReminderController {
    constructor(service) {
        this.service = service;
        this.handleCreateReminder = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const { text_input } = req.body;
                const result = yield this.service.handleCreateReminderService(text_input);
                return res.status(result.status).json(result);
            }
            catch (error) {
                return next(error);
            }
        });
        this.handleUpdateReminder = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const id = Number(req.params.id);
                const body = req.body;
                const result = yield this.service.handleUpdateReminderService(id, body);
                return res.status(result.status).json(result);
            }
            catch (error) {
                next(error);
            }
        });
        this.handleDeleteReminder = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const id = Number(req.params.id);
                const result = yield this.service.handleDeleteReminderService(id);
                return res.status(result.status).json(result);
            }
            catch (error) {
                next(error);
            }
        });
        this.handleDetailReminder = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const id = Number(req.params.id);
                const result = yield this.service.handleDetailReminderService(id);
                return res.status(result.status).json(result);
            }
            catch (error) {
                next(error);
            }
        });
        this.handleSearchReminders = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const { s, range } = req.query;
                const page = Number(req.query.page) || 1;
                const limit = Number(req.query.limit) || 10;
                const optionFilters = {
                    s,
                    range: range || "all_time",
                };
                const result = yield this.service.handleSearchRemindersService(page, limit, optionFilters);
                return res.status(result.status).json(result);
            }
            catch (error) {
                next(error);
            }
        });
    }
}
exports.ReminderController = ReminderController;
