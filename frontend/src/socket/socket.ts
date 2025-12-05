// Khởi tạo kết nối socket.io-client tới backend để nhận thông báo real-time
import { io } from "socket.io-client";

// URL backend socket (cần trùng với server trong backend/src/socket/socket.ts)
export const socket = io("http://localhost:3000");
