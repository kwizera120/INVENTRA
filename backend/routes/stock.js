import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import Product from "../models/Product.js";
import StockTransaction from "../models/StockTransaction.js";
import { createActivity, getPagination } from "../utils/helpers.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/", async (req, res) => {
  const { skip, limit } = getPagination(req);
  const filter = { companyId: req.user.companyId, isDeleted: false };
  const [items, total] = await Promise.all([
    StockTransaction.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate("productId", "name sku"),
    StockTransaction.countDocuments(filter)
  ]);
  res.json({ items, total });
});

router.get("/export/csv", async (req, res) => {
  const items = await StockTransaction.find({
    companyId: req.user.companyId,
    isDeleted: false
  })
    .sort({ createdAt: -1 })
    .populate("productId", "name sku");

  const rows = [
    ["Type", "SKU", "ProductName", "Quantity", "CreatedAt"],
    ...items.map((tx) => [
      tx.type,
      tx.productId?.sku || "",
      tx.productId?.name || "",
      tx.quantity,
      tx.createdAt ? new Date(tx.createdAt).toISOString() : ""
    ])
  ];

  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=stock-transactions.csv");
  return res.send(csv);
});

router.post("/", async (req, res) => {
  const { productId, type, quantity } = req.body;
  const product = await Product.findOne({
    _id: productId,
    companyId: req.user.companyId,
    isDeleted: false
  });
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  if (type === "OUT" && product.quantity < quantity) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  const delta = type === "IN" ? quantity : -quantity;
  product.quantity += delta;
  await product.save();

  const tx = await StockTransaction.create({
    companyId: req.user.companyId,
    productId,
    type,
    quantity,
    createdBy: req.user.userId
  });

  await createActivity({
    companyId: req.user.companyId,
    message: `Stock ${type === "IN" ? "in" : "out"}: ${quantity} for ${product.name}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  req.app.get("io").to(req.user.companyId.toString()).emit("stock:updated", {
    productId,
    quantity: product.quantity
  });
  res.status(201).json(tx);
});

export default router;
