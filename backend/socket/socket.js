import { Server } from "socket.io";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("⚡ New client connected:", socket.id);

    const userId = socket.handshake.query.userId;
    console.log("User connected with ID:", userId);
    const role = socket.handshake.query.role;

    // ✅ join personal room
    if (userId) {
      socket.join(userId.toString());
      console.log(`Joined user room: ${userId}`);
    }

    // ✅ join role room
    if (role) {
      socket.join(role);
      console.log(`Joined role room: ${role}`);
    }

    socket.on("disconnect", () => {
      console.log("❌ User disconnected:", socket.id);
    });
  });

  return io;
};

export { io };