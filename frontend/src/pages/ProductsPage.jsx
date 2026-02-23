import { useEffect, useMemo, useState } from "react";
import { Eye, Package, Pencil, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api from "../utils/api.js";
import { useToast } from "../components/ToastProvider.jsx";
import { getSocket } from "../utils/socket.js";
import Skeleton from "../components/Skeleton.jsx";

const emptyForm = {
  name: "",
  sku: "",
  category: "",
  quantity: "",
  cost: "",
  price: "",
  lowStockThreshold: ""
};

export default function ProductsPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ key: "name", dir: "asc" });
  const [category, setCategory] = useState("all");
  const [params] = useSearchParams();
  const limit = 10;

  const pages = useMemo(() => Math.max(Math.ceil(total / limit), 1), [total]);

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/products?page=${page}&limit=${limit}&search=${search}`);
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch {
      addToast("Failed to load products.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, search]);

  useEffect(() => {
    const socket = getSocket();
    const handleUpdate = () => load();
    socket.on("stock:updated", handleUpdate);
    return () => {
      socket.off("stock:updated", handleUpdate);
    };
  }, [page, search]);

  useEffect(() => {
    if (params.get("create") === "1") {
      const formEl = document.getElementById("product-form");
      if (formEl) formEl.scrollIntoView({ behavior: "smooth" });
    }
  }, [params]);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      category: form.category?.trim() || "Uncategorized",
      quantity: Number(form.quantity || 0),
      cost: Number(form.cost || 0),
      price: Number(form.price || 0),
      lowStockThreshold: Number(form.lowStockThreshold || 0)
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        addToast("Product updated.", "success");
      } else {
        await api.post("/products", payload);
        addToast("Product created.", "success");
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch {
      addToast("Save failed.", "error");
    }
  };

  const startEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      sku: product.sku,
      quantity: product.quantity,
      cost: product.cost,
      price: product.price,
      lowStockThreshold: product.lowStockThreshold,
      category: product.category || "Uncategorized"
    });
    const formEl = document.getElementById("product-form");
    if (formEl) formEl.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      addToast("Product deleted.", "success");
      load();
    } catch {
      addToast("Delete failed.", "error");
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get("/products/export/csv", { responseType: "blob" });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "products.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast("Export failed.", "error");
    }
  };

  const categories = useMemo(() => {
    const set = new Set(items.map((item) => item.category || "Uncategorized"));
    return ["all", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    const list =
      category === "all"
        ? items
        : items.filter((i) => (i.category || "Uncategorized") === category);
    const sorted = [...list].sort((a, b) => {
      const aVal = a[sort.key];
      const bVal = b[sort.key];
      if (aVal === bVal) return 0;
      if (sort.dir === "asc") return aVal > bVal ? 1 : -1;
      return aVal < bVal ? 1 : -1;
    });
    return sorted;
  }, [items, sort, category]);

  const toggleSort = (key) => {
    setSort((prev) => ({
      key,
      dir: prev.key === key && prev.dir === "asc" ? "desc" : "asc"
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Inventory</h2>
          <p className="text-sm text-slate-500">Manage product catalog and stock thresholds.</p>
        </div>
        <button
          className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm smooth hover:border-blue-500 sm:w-auto"
          onClick={handleExport}
        >
          Export CSV
        </button>
      </div>

      <form id="product-form" onSubmit={handleSubmit} className="card grid gap-4 p-6 md:grid-cols-3">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Product name"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          required
        />
        <input
          name="sku"
          value={form.sku}
          onChange={handleChange}
          placeholder="SKU"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          required
        />
        <input
          name="category"
          value={form.category}
          onChange={handleChange}
          placeholder="Category"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          name="quantity"
          value={form.quantity}
          onChange={handleChange}
          type="number"
          min="0"
          placeholder="Quantity"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          name="cost"
          value={form.cost}
          onChange={handleChange}
          type="number"
          min="0"
          step="0.01"
          placeholder="Cost"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          name="price"
          value={form.price}
          onChange={handleChange}
          type="number"
          min="0"
          step="0.01"
          placeholder="Price"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          name="lowStockThreshold"
          value={form.lowStockThreshold}
          onChange={handleChange}
          type="number"
          min="0"
          placeholder="Low stock threshold"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <div className="flex gap-3 md:col-span-3">
          <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white">
            {editingId ? "Update Product" : "Add Product"}
          </button>
          {editingId && (
            <button
              type="button"
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex flex-wrap gap-3">
            <input
              placeholder="Search products"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="w-60 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>
          </div>
          <span className="text-xs text-slate-400">
            Page {page} of {pages}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                <th className="table-cell cursor-pointer" onClick={() => toggleSort("name")}>
                  Product
                </th>
                <th className="table-cell cursor-pointer" onClick={() => toggleSort("quantity")}>
                  Quantity
                </th>
                <th className="table-cell cursor-pointer" onClick={() => toggleSort("cost")}>
                  Cost
                </th>
                <th className="table-cell cursor-pointer" onClick={() => toggleSort("price")}>
                  Price
                </th>
                <th className="table-cell">Low Stock</th>
                <th className="table-cell">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td className="table-cell" colSpan="6">
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((product) => (
                  <tr key={product._id} className="border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900">
                    <td className="table-cell">
                      <div className="font-medium text-slate-800 dark:text-slate-100">{product.name}</div>
                      <div className="text-xs text-slate-400">{product.sku}</div>
                    </td>
                    <td className="table-cell">{product.quantity}</td>
                    <td className="table-cell">${product.cost}</td>
                    <td className="table-cell">${product.price}</td>
                    <td className="table-cell">
                      <span
                        className={`badge ${
                          product.quantity < product.lowStockThreshold
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {product.lowStockThreshold}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <button className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-blue-600">
                          <Eye className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                        <button
                          className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-blue-600"
                          onClick={() => startEdit(product)}
                        >
                          <Pencil className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                        <button
                          className="rounded-lg border border-slate-200 p-2 text-rose-500 hover:text-rose-600"
                          onClick={() => handleDelete(product._id)}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td className="table-cell" colSpan="6">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Package className="h-4 w-4" />
                      No products found.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-6 py-4 text-sm text-slate-500">
          <span>{total} products total</span>
          <div className="flex gap-2">
            <button
              className="rounded-lg border border-slate-200 px-3 py-1"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
            >
              Prev
            </button>
            <button
              className="rounded-lg border border-slate-200 px-3 py-1"
              disabled={page >= pages}
              onClick={() => setPage((p) => Math.min(p + 1, pages))}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
