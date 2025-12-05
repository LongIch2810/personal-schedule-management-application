// File khởi tạo server Express, cấu hình CORS, kết nối DB, socket và cron job gửi thông báo
import express, { Express, Request, Response } from "express";
import * as dotenv from "dotenv";
import { AppDataSource } from "./database/data-source";
import cors from "cors";
import { API_PREFIX } from "./utils/constants";
import { errorHandler } from "./middlewares/errorHandler.middleware";
import { ReminderService } from "./services/reminder.service";
import { ReminderController } from "./controllers/reminder.controller";
import { createReminderRoute } from "./routes/reminder.route";
import { Reminder } from "./entities/reminder.entity";
import cron from "node-cron";
import http from "http";
import { getIO, initialSocket } from "./socket/socket";
// Đọc biến môi trường từ file .env (PORT, GOOGLE_API_KEY, ...)
dotenv.config();

// Khởi tạo ứng dụng Express
const app: Express = express();
// Cổng chạy server, ưu tiên PORT từ .env, mặc định 3000
const port: number = Number(process.env.PORT) || 3000;
// Middleware cho phép parse JSON trong request body
app.use(express.json());

// Cấu hình CORS cho phép frontend (Vite chạy port 5173) gọi API và sử dụng cookie/credentials
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
    allowedHeaders: "*",
    credentials: true,
  })
);

// IIFE async để có thể dùng await khi khởi động ứng dụng
(async function () {
  try {
    // Kết nối database SQLite thông qua TypeORM
    await AppDataSource.initialize();
    console.log("Sqlite + TypeOrm connected");

    // Lấy repository cho entity Reminder, inject vào service & controller
    const repository = AppDataSource.getRepository(Reminder);
    const service = new ReminderService(repository);
    const controller = new ReminderController(service);
    const router = createReminderRoute(controller);
    // Mount toàn bộ route reminder dưới prefix chung, ví dụ /api/v1/reminders
    app.use(API_PREFIX, router);
    // Middleware xử lý lỗi tập trung, luôn đặt dưới các route
    app.use(errorHandler);
    // Tạo HTTP server từ Express app để có thể dùng chung cho socket.io
    const httpServer = http.createServer(app);

    // Khởi tạo socket.io server, lắng nghe kết nối real-time từ frontend
    initialSocket(httpServer);

    // Cron job chạy mỗi phút để kiểm tra các reminder đến hạn và emit thông báo qua socket
    cron.schedule("* * * * *", async () => {
      console.log("Chạy kiểm tra định kỳ mỗi phút");
      const dueReminders = await service.handleGetDueRemindersService();
      if (dueReminders.length > 0) {
        // Lấy instance socket.io hiện tại
        const io = getIO();
        // Gửi danh sách các sự kiện sắp đến hạn cho tất cả client đang kết nối
        io.emit("notification:due_reminders", dueReminders);
        console.log("Đã emit", dueReminders.length, "reminders");
      }
    });

    // Bắt đầu lắng nghe HTTP requests
    httpServer.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Database connection failed : ", error);
    process.exit(1);
  }
})();
