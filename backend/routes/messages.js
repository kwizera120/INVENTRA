import express from "express";
import path from "path";
import multer from "multer";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();
router.use(authMiddleware);

const upload = multer({
  dest: "uploads/messages",
  limits: { fileSize: 25 * 1024 * 1024 }
});

router.get("/company/:companyId", async (req, res) => {
  if (req.params.companyId !== req.user.companyId.toString()) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const peerId = req.query.peerId;
  if (!peerId) {
    return res.status(400).json({ message: "peerId is required" });
  }

  const peer = await User.findOne({ _id: peerId, companyId: req.user.companyId, isDeleted: false });
  if (!peer) return res.status(404).json({ message: "User not found" });

  const messages = await Message.find({
    companyId: req.user.companyId,
    $or: [
      { senderId: req.user.userId, receiverId: peerId },
      { senderId: peerId, receiverId: req.user.userId }
    ]
  })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("senderId", "name avatar")
    .populate("receiverId", "name avatar");

  const ordered = messages
    .map((m) => ({
      _id: m._id,
      senderId: m.senderId?._id,
      senderName: m.senderId?.name || "",
      senderAvatar: m.senderId?.avatar || "",
      receiverId: m.receiverId?._id,
      receiverName: m.receiverId?.name || "",
      receiverAvatar: m.receiverId?.avatar || "",
      companyId: m.companyId,
      message: m.message,
      type: m.type,
      attachmentUrl: m.attachmentUrl,
      attachmentName: m.attachmentName,
      attachmentMimeType: m.attachmentMimeType,
      attachmentSize: m.attachmentSize,
      isRead: m.isRead,
      createdAt: m.createdAt
    }))
    .reverse();

  res.json(ordered);
});

router.post("/upload", upload.single("attachment"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file provided" });

  const ext = path.extname(req.file.originalname || "").toLowerCase();
  const mime = req.file.mimetype || "";
  let type = "file";
  if (mime.startsWith("image/")) type = "image";
  if (mime.startsWith("audio/")) type = "audio";
  if (mime.startsWith("video/")) type = "video";

  const url = `${req.protocol}://${req.get("host")}/uploads/messages/${req.file.filename}`;

  res.json({
    attachmentUrl: url,
    attachmentName: req.file.originalname,
    attachmentMimeType: req.file.mimetype,
    attachmentSize: req.file.size,
    type,
    ext
  });
});

router.put("/read/:peerId", async (req, res) => {
  await Message.updateMany(
    {
      companyId: req.user.companyId,
      senderId: req.params.peerId,
      receiverId: req.user.userId,
      isRead: false
    },
    { isRead: true }
  );

  res.json({ message: "Marked as read" });
});

export default router;