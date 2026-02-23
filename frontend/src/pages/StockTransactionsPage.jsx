import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, DownloadCloud } from "lucide-react";
import api from "../utils/api.js";
import { useToast } from "../components/ToastProvider.jsx";
import { getSocket } from "../utils/socket.js";
import Skeleton from "../components/Skeleton.jsx";

export default function StockTransactionsPage() {
  const { addToast } = useToast();
  const [history, setHistory] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ productId: "", type: "IN", quantity: 1 });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const [{ data: stockData }, { data: productData }] = await Promise.all([
        api.get("/stock?limit=10"),
        api.get("/products?limit=100")
      ]);
      setHistory(stockData.items || []);
      setProducts(productData.items || []);
    } catch {
      addToast("Failed to load stock data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    const handleUpdate = () => load();
    socket.on("stock:updated", handleUpdate);
    return () => {
      socket.off("stock:updated", handleUpdate);
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post("/stock", {
        productId: form.productId,
        type: form.type,
        quantity: Number(form.quantity)
      });
      addToast("Stock transaction logged.", "success");
      setForm({ productId: "", type: "IN", quantity: 1 });
      load();
    } catch (error) {
      addToast(error?.response?.data?.message || "Transaction failed.", "error");
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get("/stock/export/csv", { responseType: "blob" });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "stock-transactions.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast("Export failed.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Stock Movement</h2>
          <p className="text-sm text-slate-500">
            Record stock in/out and review history.
          </p>
        </div>
        <button
          className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm sm:w-auto"
          onClick={handleExport}
        >
          <DownloadCloud className="h-4 w-4" strokeWidth={1.5} />
          Export CSV
        </button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Transaction History</h3>
          <ul className="mt-4 space-y-3">
            {loading && (
              <>
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </>
            )}
            {!loading &&
              history.map((item) => (
                <li key={item._id} className="rounded-xl border border-slate-100 px-4 py-3 text-sm dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                      {item.type === "IN" ? (
                        <ArrowDownLeft className="h-4 w-4 text-emerald-600" strokeWidth={1.5} />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-rose-600" strokeWidth={1.5} />
                      )}
                      {item.type === "IN" ? "Stock In" : "Stock Out"}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 text-slate-500">
                    {item.quantity} units - {item.productId?.sku || ""}
                  </div>
                </li>
              ))}
            {!loading && history.length === 0 && (
              <li className="text-sm text-slate-500">No transactions.</li>
            )}
          </ul>
        </div>
        <form onSubmit={handleSubmit} className="card flex flex-col gap-4 p-6">
          <h3 className="text-lg font-semibold">New Transaction</h3>
          <div>
            <label className="text-sm text-slate-600">Product</label>
            <select
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={form.productId}
              onChange={(event) => setForm((prev) => ({ ...prev, productId: event.target.value }))}
              required
            >
              <option value="">Select product</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.name} ({product.sku})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600">Type</label>
            <select
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={form.type}
              onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}
            >
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600">Quantity</label>
            <input
              type="number"
              min="1"
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={form.quantity}
              onChange={(event) => setForm((prev) => ({ ...prev, quantity: event.target.value }))}
              required
            />
          </div>
          <button
            type="submit"
            className="mt-2 rounded-xl bg-slate-900 px-4 py-2 text-sm text-white"
          >
            Save Transaction
          </button>
        </form>
      </div>
    </div>
  );
}
