import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Mail, Lock, User2 } from "lucide-react";
import { useToast } from "../components/ToastProvider.jsx";
import api from "../utils/api.js";

export default function RegisterCompanyPage() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    companyName: "",
    ownerName: "",
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/register-company", form);
      addToast("Company registered. Please login.", "success");
      navigate("/login");
    } catch (error) {
      addToast("Registration failed. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl dark:bg-slate-900 md:grid-cols-[1.1fr_1fr]">
          <div className="relative hidden flex-col justify-between bg-gradient-to-br from-blue-600 to-blue-900 p-10 text-white md:flex">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-blue-100">Inventra ERP</p>
              <h1 className="mt-4 text-3xl font-semibold">Launch your inventory workspace.</h1>
              <p className="mt-3 text-sm text-blue-100">
                Set up your organization and unlock real-time visibility across stock, tasks, and teams.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-sm">
              "We onboarded in 15 minutes and automated weekly stock reporting." — Ops Lead
            </div>
          </div>

          <div className="p-8 sm:p-10">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Register Company</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Create your company and owner account.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">Company Name</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                  <Building2 className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
                  <input
                    name="companyName"
                    value={form.companyName}
                    onChange={handleChange}
                    placeholder="Inventra Logistics"
                    className="w-full border-0 bg-transparent text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">Owner Name</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                  <User2 className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
                  <input
                    name="ownerName"
                    value={form.ownerName}
                    onChange={handleChange}
                    placeholder="Alex Johnson"
                    className="w-full border-0 bg-transparent text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">Work Email</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                  <Mail className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@company.com"
                    className="w-full border-0 bg-transparent text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">Password</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                  <Lock className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full border-0 bg-transparent text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? "Creating..." : "Create Company"}
              </button>
            </form>

            <div className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}