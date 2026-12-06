const http = require("http");
const { Server } = require("socket.io");
const app = require("./src/app");
const connectDb = require("./src/db/Db");

let server;

// Handling uncaught exceptions
process.on("uncaughtException", (err) => {
  console.log(`Error: ${err.message}`);
  console.log("Shutting down server due to uncaught exception");
  process.exit(1);
});

// Config
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config({
    path: "./src/config/.env",
  });
}

const PORT = process.env.PORT || 3000;

// Track connected users: [{ userId, socketId }]
let onlineUsers = [];

const addUser = (userId, socketId) => {
  if (!userId) return;
  const existing = onlineUsers.find((u) => u.userId === userId);
  if (existing) {
    existing.socketId = socketId;
  } else {
    onlineUsers.push({ userId, socketId });
  }
};

const removeUser = (socketId) => {
  onlineUsers = onlineUsers.filter((u) => u.socketId !== socketId);
};

const getUser = (userId) => onlineUsers.find((u) => u.userId === userId);

// Start server with Socket.IO
async function startServer() {
  try {
    await connectDb();

    server = http.createServer(app);

    const io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL
          ? process.env.FRONTEND_URL.split(",").map((u) => u.trim())
          : "http://localhost:5173",
        credentials: true,
      },
    });

    io.on("connection", (socket) => {
      socket.on("addUser", (userId) => {
        addUser(userId, socket.id);
        io.emit("getUsers", onlineUsers);
      });

      socket.on(
        "sendMessage",
        ({ _id, senderId, receiverId, text, conversationId, createdAt }) => {
          const receiver = getUser(receiverId);
          if (receiver) {
            io.to(receiver.socketId).emit("getMessage", {
              _id,
              sender: senderId,
              text,
              conversationId,
              createdAt: createdAt || new Date().toISOString(),
            });
          }
        }
      );

      socket.on("disconnect", () => {
        removeUser(socket.id);
        io.emit("getUsers", onlineUsers);
      });
    });

    server.listen(PORT, () => {
      console.log(`Server + Socket.IO running on port ${PORT}`);
    });
  } catch (err) {
    console.log("server not running", err);
    process.exit(1);
  }
}

startServer();

// Handling unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.log(`Error: ${err.message}`);
  console.log("Shutting down server due to unhandled promise rejection");

  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});
