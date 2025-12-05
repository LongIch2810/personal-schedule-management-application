// Khởi tạo và quản lý instance duy nhất của Socket.IO server
import { Server as HttpServer } from "http";
import { Server } from "socket.io";

// Biến toàn cục lưu instance socket.io sau khi khởi tạo
let io: Server | null = null;

// Hàm khởi tạo socket.io từ HTTP server, cấu hình CORS cho frontend
export const initialSocket = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
    },
  });

  // Lắng nghe sự kiện khi client kết nối đến
  io.on("connection", (socket) => {
    console.log(">>> Client connected:", socket.id);

    // Log khi client ngắt kết nối
    socket.on("disconnect", () => {
      console.log(">>> Client disconnected:", socket.id);
    });
  });

  return io;
};

// Trả về instance socket.io hiện tại, ném lỗi nếu chưa được khởi tạo
export const getIO = (): Server => {
  if (!io) throw new Error("Socket.io chưa init");
  return io;
};
