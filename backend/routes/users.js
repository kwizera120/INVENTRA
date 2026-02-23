import express from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import User from "../models/User.js";
import Message from "../models/Message.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();
router.use(authMiddleware);

const upload = multer({ dest: "uploads/" });

router.get("/me", async (req, res) => {
  const user = await User.findOne({ _id: req.user.userId, isDeleted: false }).select(
    "name email role companyId avatar isOnline lastSeen lastReadAt firstName lastName mobileNumber gender idNumber taxIdentificationNumber taxIdentificationCountry residentialAddress"
  );
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

router.put("/update", async (req, res) => {
  const {
    name,
    email,
    avatar,
    firstName,
    lastName,
    mobileNumber,
    gender,
    idNumber,
    taxIdentificationNumber,
    taxIdentificationCountry,
    residentialAddress
  } = req.body;

  const existing = await User.findOne({ email, _id: { $ne: req.user.userId }, isDeleted: false });
  if (existing) return res.status(409).json({ message: "Email already in use" });

  const nextFirstName = firstName ?? "";
  const nextLastName = lastName ?? "";
  const nextName = name || `${nextFirstName} ${nextLastName}`.trim() || undefined;

  const user = await User.findOneAndUpdate(
    { _id: req.user.userId, isDeleted: false },
    {
      name: nextName,
      email,
      avatar,
      firstName: nextFirstName,
      lastName: nextLastName,
      mobileNumber,
      gender,
      idNumber,
      taxIdentificationNumber,
      taxIdentificationCountry,
      residentialAddress
    },
    { new: true }
  ).select(
    "name email role companyId avatar isOnline lastSeen lastReadAt firstName lastName mobileNumber gender idNumber taxIdentificationNumber taxIdentificationCountry residentialAddress"
  );

  res.json(user);
});

router.put("/change-password", async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findOne({ _id: req.user.userId, isDeleted: false });
  if (!user) return res.status(404).json({ message: "User not found" });
  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) return res.status(400).json({ message: "Current password incorrect" });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: "Password updated" });
});

router.post("/avatar", upload.single("avatar"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file" });
  const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
  const user = await User.findOneAndUpdate(
    { _id: req.user.userId, isDeleted: false },
    { avatar: url },
    { new: true }
  ).select(
    "name email role companyId avatar isOnline lastSeen lastReadAt firstName lastName mobileNumber gender idNumber taxIdentificationNumber taxIdentificationCountry residentialAddress"
  );
  res.json(user);
});

router.get("/company/:companyId", async (req, res) => {
  if (req.params.companyId !== req.user.companyId.toString()) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const users = await User.find({
    companyId: req.user.companyId,
    isDeleted: false,
    _id: { $ne: req.user.userId }
  }).select("name email avatar isOnline lastSeen lastReadAt");

  const unreadAgg = await Message.aggregate([
    {
      $match: {
        companyId: req.user.companyId,
        receiverId: req.user.userId,
        isRead: false
      }
    },
    { $group: { _id: "$senderId", count: { $sum: 1 } } }
  ]);

  const unreadMap = new Map(unreadAgg.map((u) => [u._id.toString(), u.count]));

  const payload = users.map((u) => ({
    _id: u._id,
    name: u.name,
    email: u.email,
    avatar: u.avatar,
    isOnline: u.isOnline,
    lastSeen: u.lastSeen,
    unread: unreadMap.get(u._id.toString()) || 0
  }));

  res.json(payload);
});

router.post("/read", async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.user.userId, isDeleted: false },
    { lastReadAt: new Date() },
    { new: true }
  ).select("lastReadAt");
  res.json(user);
});

export default router;