import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearStoredUser } from "../utils/auth.js";
import { disconnectSocket, getSocket } from "../utils/socket.js";
import Sidebar from "./Sidebar.jsx";
import TopNav from "./TopNav.jsx";
import { useAuth } from "./AuthProvider.jsx";
import api from "../utils/api.js";

export default function SidebarLayout({ children }) {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const loadCount = async () => {
      try {
        const { data } = await api.get("/notifications/count");
        setNotificationCount(data.count || 0);
      } catch {
        setNotificationCount(0);
      }
    };

    loadCount();

    const socket = getSocket();
    socket.on("notification:new", loadCount);
    socket.on("receiveMessage", loadCount);
    return () => {
      socket.off("notification:new", loadCount);
      socket.off("receiveMessage", loadCount);
    };
  }, [user]);

  const handleLogout = () => {
    clearStoredUser();
    disconnectSocket();
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onToggle={() => setCollapsed((prev) => !prev)}
        onLogout={handleLogout}
        role={user?.role}
      />
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          collapsed ? "md:ml-[84px]" : "md:ml-[260px]"
        }`}
      >
        <TopNav
          onLogout={handleLogout}
          onMenu={() => setMobileOpen(true)}
          user={user}
          notificationCount={notificationCount}
        />
        <main className="flex-1 px-4 pb-10 pt-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}