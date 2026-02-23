import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import ActivityLog from "../models/ActivityLog.js";
import { getPagination } from "../utils/helpers.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/", async (req, res) => {
  const { skip, limit } = getPagination(req);
  const filter = { companyId: req.user.companyId, isDeleted: false };
  const [items, total] = await Promise.all([
    ActivityLog.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    ActivityLog.countDocuments(filter)
  ]);
  res.json({ items, total });
});

export default router;