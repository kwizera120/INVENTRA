import { useEffect, useState } from "react";
import { DownloadCloud } from "lucide-react";
import api from "../utils/api.js";
import { useToast } from "../components/ToastProvider.jsx";
import { getSocket } from "../utils/socket.js";
import Skeleton from "../components/Skeleton.jsx";

export default function TasksPage() {
  const { addToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ title: "", status: "Pending" });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/tasks?search=${search}`);
      setTasks(data.items || []);
    } catch {
      addToast("Failed to load tasks.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    const handleUpdate = () => load();
    socket.on("tasks:updated", handleUpdate);
    return () => {
      socket.off("tasks:updated", handleUpdate);
    };
  }, [search]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post("/tasks", form);
      addToast("Task created.", "success");
      setForm({ title: "", status: "Pending" });
      load();
    } catch {
      addToast("Failed to save task.", "error");
    }
  };

  const handleStatus = async (task, status) => {
    try {
      await api.put(`/tasks/${task._id}`, { status });
      load();
    } catch {
      addToast("Update failed.", "error");
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get("/tasks/export/csv", { responseType: "blob" });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "tasks.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast("Export failed.", "error");
    }
  };

  const filtered = filter
    ? tasks.filter((task) => task.status === filter)
    : tasks;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Tasks</h2>
          <p className="text-sm text-slate-500">Create, assign, and track tasks.</p>
        </div>
        <button
          className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm sm:w-auto"
          onClick={handleExport}
        >
          <DownloadCloud className="h-4 w-4" strokeWidth={1.5} />
          Export CSV
        </button>
      </div>

      <form onSubmit={handleSubmit} className="card flex flex-wrap gap-4 p-6">
        <input
          value={form.title}
          onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          placeholder="Task title"
          className="min-w-[240px] flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
          required
        />
        <select
          value={form.status}
          onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white">
          Create Task
        </button>
      </form>

      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-3">
            <input
              placeholder="Search tasks"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-52 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="">All Status</option>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
          <span className="text-xs text-slate-400">{filtered.length} tasks shown</span>
        </div>
        <div className="mt-4 space-y-3">
          {loading && (
            <>
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </>
          )}
          {!loading &&
            filtered.map((task) => (
              <div key={task._id} className="rounded-xl border border-slate-100 px-4 py-3 dark:border-slate-800">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{task.title}</p>
                    <p className="text-xs text-slate-400">Status: {task.status}</p>
                  </div>
                  <select
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs"
                    value={task.status}
                    onChange={(event) => handleStatus(task, event.target.value)}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>
            ))}
          {!loading && filtered.length === 0 && (
            <div className="text-sm text-slate-500">No tasks found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
