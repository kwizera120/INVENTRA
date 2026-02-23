import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { Server as SocketServer } from "socket.io";
import jwt from "jsonwebtoken";
import { connectDB } from "./utils/db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import taskRoutes from "./routes/tasks.js";
import stockRoutes from "./routes/stock.js";
import employeeRoutes from "./routes/employees.js";
import reportRoutes from "./routes/reports.js";
import activityRoutes from "./routes/activity.js";
import userRoutes from "./routes/users.js";
import messageRoutes from "./routes/messages.js";
import notificationRoutes from "./routes/notifications.js";
import User from "./models/User.js";
import Message from "./models/Message.js";
import Notification from "./models/Notification.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.set("io", io);

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(new Error("Missing token"));
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
    socket.data.user = payload;
    return next();
  } catch (error) {
    return next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  socket.emit("connected", { message: "Realtime connected" });

  const { userId, companyId } = socket.data.user;
  const companyRoom = companyId.toString();
  const userRoom = userId.toString();

  socket.join(companyRoom);
  socket.join(userRoom);

  User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() }).exec();
  io.to(companyRoom).emit("presence:update", {
    userId,
    isOnline: true,
    lastSeen: new Date()
  });

  socket.on("joinCompany", (payload) => {
    if (payload.companyId !== companyRoom) return;
    socket.join(companyRoom);
  });

  socket.on("sendMessage", async (payload) => {
    const receiverId = payload.receiverId;
    if (!receiverId) return;
    if (!payload.message && !payload.attachmentUrl) return;

    const receiver = await User.findOne({
      _id: receiverId,
      companyId,
      isDeleted: false
    }).select("_id name avatar companyId");

    if (!receiver) return;

    const type = payload.type || (payload.attachmentUrl ? "file" : "text");

    const msg = await Message.create({
      senderId: userId,
      receiverId,
      companyId,
      message: payload.message || payload.attachmentName || "Attachment",
      type,
      attachmentUrl: payload.attachmentUrl || "",
      attachmentName: payload.attachmentName || "",
      attachmentMimeType: payload.attachmentMimeType || "",
      attachmentSize: payload.attachmentSize || 0,
      isRead: false
    });

    const sender = await User.findById(userId).select("name avatar");

    const outgoing = {
      _id: msg._id,
      senderId: sender?._id,
      senderName: sender?.name || "",
      senderAvatar: sender?.avatar || "",
      receiverId: receiver._id,
      receiverName: receiver.name,
      receiverAvatar: receiver.avatar || "",
      companyId,
      message: msg.message,
      type: msg.type,
      attachmentUrl: msg.attachmentUrl,
      attachmentName: msg.attachmentName,
      attachmentMimeType: msg.attachmentMimeType,
      attachmentSize: msg.attachmentSize,
      isRead: msg.isRead,
      createdAt: msg.createdAt
    };

    await Notification.create({
      companyId,
      userId: receiver._id,
      type: "system",
      title: "New Message",
      message: `${sender?.name || "A teammate"} sent you a message`,
      isRead: false
    });

    io.to(userRoom).emit("receiveMessage", outgoing);
    io.to(receiverId.toString()).emit("receiveMessage", outgoing);
    io.to(companyRoom).emit("notification:new");
  });

  socket.on("disconnect", () => {
    const lastSeen = new Date();
    User.findByIdAndUpdate(userId, { isOnline: false, lastSeen }).exec();
    io.to(companyRoom).emit("presence:update", {
      userId,
      isOnline: false,
      lastSeen
    });
  });
});

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "uploads");
const messageUploadsDir = path.join(uploadsDir, "messages");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(messageUploadsDir)) {
  fs.mkdirSync(messageUploadsDir, { recursive: true });
}
app.use("/uploads", express.static(uploadsDir));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server", error);
  });
