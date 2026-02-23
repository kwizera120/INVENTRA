import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  PackagePlus
} from "lucide-react";
import api from "../utils/api.js";
import { useToast } from "../components/ToastProvider.jsx";

const iconMap = {
  restock: PackagePlus,
  order: CheckCircle,
  warning: AlertCircle,
  system: CheckCircle
};

export default function NotificationsPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);

  const load = async () => {
    try {
      const { data } = await api.get("/notifications");
      setItems(data || []);
    } catch {
      addToast("Failed to load notifications.", "error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setItems((prev) => prev.map((item) => (item._id === id ? { ...item, isRead: true } : item)));
    } catch {
      addToast("Failed to mark notification.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Notifications</h2>
        <p className="text-sm text-slate-500">Latest alerts and system events.</p>
      </div>
      <div className="grid gap-4">
        {items.map((item) => {
          const Icon = iconMap[item.type] || CheckCircle;
          return (
            <div key={item._id} className="card flex items-center justify-between p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.message}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</span>
                {!item.isRead && (
                  <button
                    className="rounded-xl border border-slate-200 px-3 py-1 text-xs dark:border-slate-800"
                    onClick={() => markRead(item._id)}
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            All caught up.
          </div>
        )}
      </div>
    </div>
  );
}