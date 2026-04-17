import { Server } from "socket.io";

export function setupSocket(io) {
  io.on("connection", (socket) => {
    const userId = socket.handshake.auth?.userId;
    if (!userId) return socket.disconnect();

    socket.join(String(userId));
    // eslint-disable-next-line no-console
    console.log(`User connected: ${userId}`);

    socket.on("session:join-room", (roomName) => socket.join(`room:${roomName}`));
    socket.on("session:leave-room", (roomName) => socket.leave(`room:${roomName}`));

    socket.on("whiteboard:draw", (data) => {
      socket.to(`room:${data.roomName}`).emit("whiteboard:draw", data);
    });

    socket.on("whiteboard:clear", (data) => {
      socket.to(`room:${data.roomName}`).emit("whiteboard:clear");
    });

    socket.on("typing:start", ({ receiverId }) => {
      io.to(receiverId).emit("typing:start", { senderId: userId });
    });

    socket.on("typing:stop", ({ receiverId }) => {
      io.to(receiverId).emit("typing:stop", { senderId: userId });
    });

    socket.on("disconnect", () => {
      // eslint-disable-next-line no-console
      console.log(`User disconnected: ${userId}`);
    });
  });
}

export function initSocket(httpServer, clientUrl) {
  const io = new Server(httpServer, {
    cors: {
      origin: clientUrl,
      credentials: true
    }
  });
  setupSocket(io);
  return io;
}
