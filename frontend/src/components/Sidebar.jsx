import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  Bell,
  Boxes,
  ChevronLeft,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  PlusSquare,
  Settings,
  Users
} from "lucide-react";
import clsx from "clsx";
import { NavLink } from "react-router-dom";

const items = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Inventory", path: "/products", icon: Boxes },
  { label: "Add Product", path: "/products?create=1", icon: PlusSquare },
  { label: "Stock Movement", path: "/stock", icon: ArrowLeftRight },
  { label: "Tasks", path: "/tasks", icon: ClipboardList },
  { label: "Reports", path: "/reports", icon: BarChart3 },
  { label: "Chat", path: "/chat", icon: MessageCircle },
  { label: "Notifications", path: "/notifications", icon: Bell },
  { label: "Activity Logs", path: "/activity", icon: Activity },
  { label: "Users", path: "/employees", icon: Users, roles: ["Owner", "Manager"] },
  { label: "Settings", path: "/settings", icon: Settings }
];

export default function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
  onToggle,
  onLogout,
  role
}) {
  return (
    <>
      {mobileOpen && (
        <button
          className="fixed inset-0 z-40 bg-slate-950/50 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={clsx(
          "fixed left-0 top-0 z-50 flex h-full flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-950",
          collapsed ? "w-[84px]" : "w-[260px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <LayoutDashboard className="h-5 w-5" strokeWidth={1.5} />
            </div>
            {!collapsed && (
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Inventra</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">ERP Suite</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="hidden rounded-lg border border-slate-200 p-1 text-slate-500 transition hover:text-blue-600 dark:border-slate-800 md:inline-flex"
          >
            <ChevronLeft className={clsx("h-5 w-5 transition", collapsed && "rotate-180")} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 pb-6">
          {items
            .filter((item) => !item.roles || item.roles.includes(role))
            .map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.label}
                  to={item.path}
                  className={({ isActive }) =>
                    clsx(
                      "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                      isActive
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        strokeWidth={1.5}
                        className={clsx(
                          "h-5 w-5 transition",
                          isActive ? "text-blue-600" : "text-slate-400 group-hover:text-blue-600"
                        )}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </>
                  )}
                </NavLink>
              );
            })}
        </nav>

        <div className="border-t border-slate-200 px-3 py-4 dark:border-slate-800">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400"
          >
            <LogOut className="h-5 w-5" strokeWidth={1.5} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
