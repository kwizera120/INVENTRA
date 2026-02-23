import { useState } from "react";
import {
  Bell,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  User
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "./ThemeProvider.jsx";

export default function TopNav({ onLogout, onMenu, notificationCount = 0, user }) {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const initials = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 px-6 py-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenu}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-950 md:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <div className="relative hidden w-full max-w-md items-center md:flex">
            <Search className="absolute left-3 h-4 w-4 text-slate-400" strokeWidth={1.5} />
            <input
              placeholder="Search products, tasks, employees..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-700 transition focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            className="rounded-xl border border-slate-200 bg-white p-2 transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-950"
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate("/notifications")}
            className="relative rounded-xl border border-slate-200 bg-white p-2 transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-950"
          >
            <Bell className="h-4 w-4" strokeWidth={1.5} />
            {notificationCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white">
                {notificationCount}
              </span>
            )}
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 transition hover:border-blue-500 dark:border-slate-800 dark:bg-slate-950"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                  {initials}
                </div>
              )}
              <span className="hidden text-sm font-medium text-slate-700 md:inline dark:text-slate-200">
                {user?.name || "User"}
              </span>
            </button>
            {open && (
              <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate("/settings");
                  }}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  <User className="h-4 w-4" strokeWidth={1.5} />
                  {user?.name || "My Profile"}
                </button>
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate("/settings");
                  }}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  <Settings className="h-4 w-4" strokeWidth={1.5} />
                  Account Settings
                </button>
                <button
                  onClick={onLogout}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}