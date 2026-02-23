import express from "express";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roles.js";
import { getPagination, createActivity } from "../utils/helpers.js";

const router = express.Router();
router.use(authMiddleware);
router.use(allowRoles("Owner", "Manager"));

router.get("/", async (req, res) => {
  const { skip, limit, search } = getPagination(req);
  const filter = {
    companyId: req.user.companyId,
    isDeleted: false,
    ...(search && { name: new RegExp(search, "i") })
  };
  const [items, total] = await Promise.all([
    User.find(filter).skip(skip).limit(limit).select("name email role"),
    User.countDocuments(filter)
  ]);
  res.json({ items, total });
});

router.get("/export/csv", async (req, res) => {
  const items = await User.find({
    companyId: req.user.companyId,
    isDeleted: false
  })
    .sort({ createdAt: -1 })
    .select("name email role createdAt");

  const rows = [
    ["Name", "Email", "Role", "CreatedAt"],
    ...items.map((user) => [
      user.name,
      user.email,
      user.role,
      user.createdAt ? new Date(user.createdAt).toISOString() : ""
    ])
  ];

  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=employees.csv");
  return res.send(csv);
});

router.post("/", async (req, res) => {
  const { name, email, password, role } = req.body;
  const existing = await User.findOne({ email, isDeleted: false });
  if (existing) {
    return res.status(409).json({ message: "Email already used" });
  }
  const bcrypt = await import("bcryptjs");
  const hashed = await bcrypt.default.hash(password, 10);
  const user = await User.create({
    companyId: req.user.companyId,
    name,
    email,
    password: hashed,
    role
  });
  await createActivity({
    companyId: req.user.companyId,
    message: `Employee added: ${name}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  res.status(201).json({ id: user._id, name, email, role });
});

router.put(":id", async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, companyId: req.user.companyId, isDeleted: false },
    req.body,
    { new: true }
  ).select("name email role");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  await createActivity({
    companyId: req.user.companyId,
    message: `Employee updated: ${user.name}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  res.json(user);
});

router.delete(":id", async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, companyId: req.user.companyId, isDeleted: false },
    { isDeleted: true },
    { new: true }
  );
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  await createActivity({
    companyId: req.user.companyId,
    message: `Employee removed: ${user.name}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  res.json({ message: "Deleted" });
});

export default router;
