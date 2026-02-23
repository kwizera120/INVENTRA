import { useEffect, useState } from "react";
import { DownloadCloud } from "lucide-react";
import api from "../utils/api.js";
import { useToast } from "../components/ToastProvider.jsx";
import Skeleton from "../components/Skeleton.jsx";

export default function EmployeesPage() {
  const { addToast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Staff" });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/employees?limit=50");
      setEmployees(data.items || []);
    } catch {
      addToast("Failed to load employees.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post("/employees", form);
      addToast("Employee invited.", "success");
      setForm({ name: "", email: "", password: "", role: "Staff" });
      load();
    } catch {
      addToast("Invite failed.", "error");
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get("/employees/export/csv", { responseType: "blob" });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "employees.csv";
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
          <h2 className="text-2xl font-semibold">Users</h2>
          <p className="text-sm text-slate-500">Manage user roles and access.</p>
        </div>
        <button
          className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm sm:w-auto"
          onClick={handleExport}
        >
          <DownloadCloud className="h-4 w-4" strokeWidth={1.5} />
          Export CSV
        </button>
      </div>

      <form onSubmit={handleSubmit} className="card grid gap-4 p-6 md:grid-cols-2">
        <input
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
          placeholder="Full name"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          required
        />
        <input
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          placeholder="Email"
          type="email"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          required
        />
        <input
          value={form.password}
          onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          placeholder="Temporary password"
          type="password"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          required
        />
        <select
          value={form.role}
          onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option>Owner</option>
          <option>Manager</option>
          <option>Staff</option>
        </select>
        <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white md:col-span-2">
          Invite Employee
        </button>
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-400">
            <tr>
              <th className="table-cell">Name</th>
              <th className="table-cell">Email</th>
              <th className="table-cell">Role</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="table-cell" colSpan="3">
                  <Skeleton className="h-12 w-full" />
                </td>
              </tr>
            )}
            {!loading &&
              employees.map((employee) => (
                <tr key={employee._id} className="border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900">
                  <td className="table-cell font-medium text-slate-800">{employee.name}</td>
                  <td className="table-cell">{employee.email}</td>
                  <td className="table-cell">
                    <span className="badge bg-slate-100 text-slate-600">{employee.role}</span>
                  </td>
                </tr>
              ))}
            {!loading && employees.length === 0 && (
              <tr>
                <td className="table-cell" colSpan="3">
                  No employees yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
