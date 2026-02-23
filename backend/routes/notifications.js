import express from "express";
import Notification from "../models/Notification.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/", async (req, res) => {
  const items = await Notification.find({
    companyId: req.user.companyId,
    userId: req.user.userId
  })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(items);
});

router.get("/count", async (req, res) => {
  const count = await Notification.countDocuments({
    companyId: req.user.companyId,
    userId: req.user.userId,
    isRead: false
  });
  res.json({ count });
});

router.put("/:id/read", async (req, res) => {
  const item = await Notification.findOneAndUpdate(
    {
      _id: req.params.id,
      companyId: req.user.companyId,
      userId: req.user.userId
    },
    { isRead: true },
    { new: true }
  );
  if (!item) return res.status(404).json({ message: "Notification not found" });
  res.json(item);
});

router.put("/read-all", async (req, res) => {
  await Notification.updateMany(
    { companyId: req.user.companyId, userId: req.user.userId, isRead: false },
    { isRead: true }
  );
  res.json({ message: "All notifications marked as read" });
});

export default router;
