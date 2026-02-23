import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import Product from "../models/Product.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import StockTransaction from "../models/StockTransaction.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/summary", async (req, res) => {
  const companyId = req.user.companyId;
  const [products, lowStock, pendingTasks, completedTasks, employees] = await Promise.all([
    Product.countDocuments({ companyId, isDeleted: false }),
    Product.countDocuments({
      companyId,
      isDeleted: false,
      $expr: { $lt: ["$quantity", "$lowStockThreshold"] }
    }),
    Task.countDocuments({ companyId, isDeleted: false, status: "Pending" }),
    Task.countDocuments({ companyId, isDeleted: false, status: "Completed" }),
    User.countDocuments({ companyId, isDeleted: false })
  ]);
  res.json({ products, lowStock, pendingTasks, completedTasks, employees });
});

router.get("/charts", async (req, res) => {
  const companyId = req.user.companyId;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const revenueAgg = await StockTransaction.aggregate([
    {
      $match: {
        companyId,
        isDeleted: false,
        type: "OUT",
        createdAt: { $gte: start }
      }
    },
    {
      $lookup: {
        from: "products",
        localField: "productId",
        foreignField: "_id",
        as: "product"
      }
    },
    { $unwind: "$product" },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        revenue: { $sum: { $multiply: ["$quantity", "$product.price"] } },
        sales: { $sum: "$quantity" }
      }
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } }
  ]);

  const months = [];
  for (let i = 0; i < 6; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth() + i, 1);
    months.push({ year: date.getFullYear(), month: date.getMonth() + 1 });
  }

  const salesSeries = months.map((m) => {
    const found = revenueAgg.find((r) => r._id.year === m.year && r._id.month === m.month);
    const label = new Date(m.year, m.month - 1, 1).toLocaleString("en-US", { month: "short" });
    return {
      month: label,
      revenue: found?.revenue || 0,
      sales: found?.sales || 0
    };
  });

  const categoryAgg = await Product.aggregate([
    { $match: { companyId, isDeleted: false } },
    {
      $group: {
        _id: { $ifNull: ["$category", "Uncategorized"] },
        value: { $sum: 1 }
      }
    },
    { $sort: { value: -1 } }
  ]);

  const categorySeries = categoryAgg.map((c) => ({ name: c._id, value: c.value }));

  const stockStatus = await Product.aggregate([
    { $match: { companyId, isDeleted: false } },
    {
      $group: {
        _id: null,
        inStock: {
          $sum: {
            $cond: [{ $gte: ["$quantity", "$lowStockThreshold"] }, 1, 0]
          }
        },
        lowStock: {
          $sum: {
            $cond: [{ $lt: ["$quantity", "$lowStockThreshold"] }, 1, 0]
          }
        }
      }
    }
  ]);

  const stockSeries = [
    { name: "In Stock", value: stockStatus[0]?.inStock || 0 },
    { name: "Low Stock", value: stockStatus[0]?.lowStock || 0 }
  ];

  res.json({ salesSeries, categorySeries, stockSeries });
});

router.get("/export/summary.csv", async (req, res) => {
  const companyId = req.user.companyId;
  const [products, lowStock, pendingTasks, completedTasks, employees] = await Promise.all([
    Product.countDocuments({ companyId, isDeleted: false }),
    Product.countDocuments({
      companyId,
      isDeleted: false,
      $expr: { $lt: ["$quantity", "$lowStockThreshold"] }
    }),
    Task.countDocuments({ companyId, isDeleted: false, status: "Pending" }),
    Task.countDocuments({ companyId, isDeleted: false, status: "Completed" }),
    User.countDocuments({ companyId, isDeleted: false })
  ]);
  const rows = [
    ["TotalProducts", "LowStock", "PendingTasks", "CompletedTasks", "Employees"],
    [products, lowStock, pendingTasks, completedTasks, employees]
  ];
  const csv = rows.map((row) => row.join(",")).join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=summary.csv");
  res.send(csv);
});

router.get("/export/summary.pdf", async (req, res) => {
  const companyId = req.user.companyId;
  const [products, lowStock, pendingTasks, completedTasks, employees] = await Promise.all([
    Product.countDocuments({ companyId, isDeleted: false }),
    Product.countDocuments({
      companyId,
      isDeleted: false,
      $expr: { $lt: ["$quantity", "$lowStockThreshold"] }
    }),
    Task.countDocuments({ companyId, isDeleted: false, status: "Pending" }),
    Task.countDocuments({ companyId, isDeleted: false, status: "Completed" }),
    User.countDocuments({ companyId, isDeleted: false })
  ]);

  const PDFDocument = (await import("pdfkit")).default;
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=summary.pdf");
  doc.pipe(res);
  doc.fontSize(18).text("Inventra Summary Report");
  doc.moveDown();
  doc.fontSize(12).text(`Total products: ${products}`);
  doc.text(`Low stock: ${lowStock}`);
  doc.text(`Pending tasks: ${pendingTasks}`);
  doc.text(`Completed tasks: ${completedTasks}`);
  doc.text(`Employees: ${employees}`);
  doc.end();
});

export default router;
