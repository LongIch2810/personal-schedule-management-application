"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIO = exports.initialSocket = void 0;
const socket_io_1 = require("socket.io");
let io = null;
const initialSocket = (httpServer) => {
    io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: "http://localhost:5173",
            methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
        },
    });
    io.on("connection", (socket) => {
        console.log(">>> Client connected:", socket.id);
        socket.on("disconnect", () => {
            console.log(">>> Client disconnected:", socket.id);
        });
    });
    return io;
};
exports.initialSocket = initialSocket;
const getIO = () => {
    if (!io)
        throw new Error("Socket.io chưa init");
    return io;
};
exports.getIO = getIO;
