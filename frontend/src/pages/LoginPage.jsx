import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import { storeToken, storeUser } from "../utils/auth.js";
import { useToast } from "../components/ToastProvider.jsx";
import api from "../utils/api.js";
import { useAuth } from "../components/AuthProvider.jsx";

export default function LoginPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      storeToken(data.token);
      const me = await api.get("/users/me");
      storeUser(me.data);
      setUser(me.data);
      addToast("Welcome back!", "success");
      navigate("/dashboard");
    } catch (error) {
      addToast("Login failed. Check credentials.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl dark:bg-slate-900 md:grid-cols-[1.1fr_1fr]">
          <div className="relative hidden flex-col justify-between bg-gradient-to-br from-slate-900 to-blue-900 p-10 text-white md:flex">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-blue-100">Inventra ERP</p>
              <h1 className="mt-4 text-3xl font-semibold">Welcome back to your ops HQ.</h1>
              <p className="mt-3 text-sm text-blue-100">
                Monitor inventory, align teams, and ship faster with real-time insights.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-sm">
              "Live stock visibility cut stock-outs by 32% in 90 days." — Inventory Lead
            </div>
          </div>

          <div className="p-8 sm:p-10">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Sign in</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Use your work email to access the dashboard.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">Email</label>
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
                {loading ? "Signing in..." : "Login"}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
              <Link to="/forgot" className="hover:text-blue-600">
                Forgot Password
              </Link>
              <Link to="/register" className="font-medium text-blue-600 hover:text-blue-700">
                Register Company
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}