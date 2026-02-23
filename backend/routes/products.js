import express from "express";
import Product from "../models/Product.js";
import { authMiddleware } from "../middleware/auth.js";
import { getPagination, createActivity } from "../utils/helpers.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", async (req, res) => {
  const { skip, limit, search } = getPagination(req);
  const filter = {
    companyId: req.user.companyId,
    isDeleted: false,
    ...(search && { name: new RegExp(search, "i") })
  };
  const [items, total] = await Promise.all([
    Product.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    Product.countDocuments(filter)
  ]);
  return res.json({ items, total });
});

router.get("/export/csv", async (req, res) => {
  const products = await Product.find({
    companyId: req.user.companyId,
    isDeleted: false
  }).sort({ createdAt: -1 });

  const rows = [
    ["Name", "SKU", "Quantity", "Cost", "Price", "LowStockThreshold"],
    ...products.map((p) => [p.name, p.sku, p.quantity, p.cost, p.price, p.lowStockThreshold])
  ];

  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=products.csv");
  return res.send(csv);
});

router.post("/", async (req, res) => {
  try {
    if (req.body.category === undefined || req.body.category === "") {
      req.body.category = "Uncategorized";
    }
    const product = await Product.create({
      ...req.body,
      companyId: req.user.companyId
    });
    await createActivity({
      companyId: req.user.companyId,
      message: `Product added: ${product.name}`,
      createdBy: req.user.userId,
      io: req.app.get("io")
    });
    req.app.get("io").to(req.user.companyId.toString()).emit("stock:updated", product);
    return res.status(201).json(product);
  } catch (error) {
    return res.status(400).json({ message: "Could not create product" });
  }
});

router.put(":id", async (req, res) => {
  if (req.body.category === "") {
    req.body.category = "Uncategorized";
  }
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, companyId: req.user.companyId, isDeleted: false },
    req.body,
    { new: true }
  );
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  await createActivity({
    companyId: req.user.companyId,
    message: `Product updated: ${product.name}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  req.app.get("io").to(req.user.companyId.toString()).emit("stock:updated", product);
  return res.json(product);
});

router.delete(":id", async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, companyId: req.user.companyId, isDeleted: false },
    { isDeleted: true },
    { new: true }
  );
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  await createActivity({
    companyId: req.user.companyId,
    message: `Product deleted: ${product.name}`,
    createdBy: req.user.userId,
    io: req.app.get("io")
  });
  return res.json({ message: "Deleted" });
});

export default router;
