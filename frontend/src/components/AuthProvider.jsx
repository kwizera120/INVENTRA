import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../utils/api.js";
import { getStoredUser, getToken, storeUser } from "../utils/auth.js";
import { getSocket } from "../utils/socket.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(Boolean(getToken()));

  const refreshUser = async () => {
    try {
      const { data } = await api.get("/users/me");
      setUser(data);
      storeUser(data);
    } catch {
      setUser(null);
      storeUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (getToken()) {
      refreshUser();
    }
  }, []);

  useEffect(() => {
    if (user && getToken()) {
      const socket = getSocket();
      socket.emit("joinCompany", { companyId: user.companyId });
    }
  }, [user]);

  const value = useMemo(
    () => ({ user, setUser, refreshUser, loading }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}