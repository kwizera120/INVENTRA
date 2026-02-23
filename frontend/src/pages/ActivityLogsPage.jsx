import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import api from "../utils/api.js";
import { getSocket } from "../utils/socket.js";
import Skeleton from "../components/Skeleton.jsx";

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/activity?limit=20");
        setLogs(data.items || []);
      } catch {
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const socket = getSocket();
    const handleActivity = (log) => {
      setLogs((prev) => [log, ...prev].slice(0, 20));
    };
    socket.on("activity:new", handleActivity);
    return () => {
      socket.off("activity:new", handleActivity);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Activity Logs</h2>
        <p className="text-sm text-slate-500">Live operational stream.</p>
      </div>
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" strokeWidth={1.5} />
            <h3 className="text-lg font-semibold">Live Feed</h3>
          </div>
          <span className="badge bg-emerald-100 text-emerald-700">Connected</span>
        </div>
        <ul className="mt-4 space-y-2 text-sm text-slate-600">
          {loading && (
            <>
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </>
          )}
          {!loading &&
            logs.map((log) => (
              <li key={log._id} className="rounded-xl border border-slate-100 px-4 py-3 dark:border-slate-800">
                {log.message}
              </li>
            ))}
          {!loading && logs.length === 0 && <li>No activity yet.</li>}
        </ul>
      </div>
    </div>
  );
}
