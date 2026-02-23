import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import Task from "../models/Task.js";
import { createActivity, getPagination } from "../utils/helpers.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/", async (req, res) => {
  const { skip, limit, search } = getPagination(req);
  const filter = {
    companyId: req.user.companyId,
    isDeleted: false,
    ...(search && { title: new RegExp(search, "i") })
  };
  const [items, total] = await Promise.all([
    Task.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    Task.countDocuments(filter)
  ]);
  res.json({ items, total });
});

router.get("/export/csv", async (req, res) => {
  const items = await Task.find({
    companyId: req.user.companyId,
    isDeleted: false
  })
    .sort({ createdAt: -1 })
    .populate("assignedTo", "name email");

  const rows = [
    ["Title", "Status", "AssignedTo", "AssignedEmail", "DueDate", "CreatedAt"],
    ...items.map((task) => [
      task.title,
      task.status,
      task.assignedTo?.name || "",
      task.assignedTo?.email || "",
      task.dueDate ? new Date(task.dueDate).toISOString() : "",
      task.createdAt ? new Date(task.createdAt).toISOString() : ""
    ])
  ];

  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=tasks.csv");
  return res.send(csv);
});

router.post("/", async (req, res) => {
  const task = await Task.create({
    ...req.body,
    companyId: req.user.companyId
  });
  await createActivity({
    companyId: req.user.companyId,
    message: `Task created: ${task.title}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  req.app.get("io").to(req.user.companyId.toString()).emit("tasks:updated", task);
  res.status(201).json(task);
});

router.put(":id", async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, companyId: req.user.companyId, isDeleted: false },
    req.body,
    { new: true }
  );
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  await createActivity({
    companyId: req.user.companyId,
    message: `Task updated: ${task.title}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  req.app.get("io").to(req.user.companyId.toString()).emit("tasks:updated", task);
  res.json(task);
});

router.delete(":id", async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, companyId: req.user.companyId, isDeleted: false },
    { isDeleted: true },
    { new: true }
  );
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  await createActivity({
    companyId: req.user.companyId,
    message: `Task deleted: ${task.title}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  res.json({ message: "Deleted" });
});

export default router;
