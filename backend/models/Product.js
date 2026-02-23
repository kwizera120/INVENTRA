import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    category: { type: String, default: "Uncategorized" },
    quantity: { type: Number, default: 0 },
    cost: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

ProductSchema.index({ companyId: 1, sku: 1 }, { unique: true });

export default mongoose.model("Product", ProductSchema);
