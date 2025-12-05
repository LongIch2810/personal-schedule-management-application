"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
const express_1 = __importDefault(require("express"));
const dotenv = __importStar(require("dotenv"));
const data_source_1 = require("./database/data-source");
const cors_1 = __importDefault(require("cors"));
const constants_1 = require("./utils/constants");
const errorHandler_middleware_1 = require("./middlewares/errorHandler.middleware");
const reminder_service_1 = require("./services/reminder.service");
const reminder_controller_1 = require("./controllers/reminder.controller");
const reminder_route_1 = require("./routes/reminder.route");
const reminder_entity_1 = require("./entities/reminder.entity");
const node_cron_1 = __importDefault(require("node-cron"));
const http_1 = __importDefault(require("http"));
const socket_1 = require("./socket/socket");
dotenv.config();
const app = (0, express_1.default)();
const port = Number(process.env.PORT) || 3000;
app.use(express_1.default.json());
app.use((0, cors_1.default)({
    origin: "http://localhost:5173", // FE của bạn
    methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
    allowedHeaders: "*",
    credentials: true, // nếu dùng cookie / auth header
}));
(function () {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield data_source_1.AppDataSource.initialize();
            console.log("Sqlite + TypeOrm connected");
            const repository = data_source_1.AppDataSource.getRepository(reminder_entity_1.Reminder);
            const service = new reminder_service_1.ReminderService(repository);
            const controller = new reminder_controller_1.ReminderController(service);
            const router = (0, reminder_route_1.createReminderRoute)(controller);
            app.use(constants_1.API_PREFIX, router);
            app.use(errorHandler_middleware_1.errorHandler);
            const httpServer = http_1.default.createServer(app);
            (0, socket_1.initialSocket)(httpServer);
            node_cron_1.default.schedule("* * * * *", () => __awaiter(this, void 0, void 0, function* () {
                console.log("Chạy kiểm tra định kỳ mỗi phút");
                const dueReminders = yield service.handleGetDueRemindersService();
                if (dueReminders.length > 0) {
                    const io = (0, socket_1.getIO)();
                    io.emit("notification:due_reminders", dueReminders);
                    console.log("Đã emit", dueReminders.length, "reminders");
                }
            }));
            httpServer.listen(port, () => {
                console.log(`Server is running on port ${port}`);
            });
        }
        catch (error) {
            console.error("Database connection failed : ", error);
            process.exit(1);
        }
    });
})();
