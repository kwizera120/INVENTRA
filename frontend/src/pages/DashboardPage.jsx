import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Package,
  ShoppingCart,
  TrendingUp
} from "lucide-react";
import api from "../utils/api.js";
import { getSocket } from "../utils/socket.js";
import Skeleton from "../components/Skeleton.jsx";

const SalesLineChart = lazy(() =>
  import("../components/Charts.jsx").then((m) => ({ default: m.SalesLineChart }))
);
const RevenueBarChart = lazy(() =>
  import("../components/Charts.jsx").then((m) => ({ default: m.RevenueBarChart }))
);
const StockDonutChart = lazy(() =>
  import("../components/Charts.jsx").then((m) => ({ default: m.StockDonutChart }))
);

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [recent, setRecent] = useState([]);

  const load = async () => {
    try {
      const [{ data: summaryData }, { data: activityData }, { data: charts }] = await Promise.all([
        api.get("/reports/summary"),
        api.get("/activity?limit=4"),
        api.get("/reports/charts")
      ]);
      setSummary(summaryData);
      setChartData(charts);
      setRecent(activityData.items || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    const handleActivity = (log) => {
      setRecent((prev) => [log, ...prev].slice(0, 4));
    };
    socket.on("activity:new", handleActivity);
    socket.on("stock:updated", load);
    socket.on("tasks:updated", load);

    return () => {
      socket.off("activity:new", handleActivity);
      socket.off("stock:updated", load);
      socket.off("tasks:updated", load);
    };
  }, []);

  const cards = useMemo(
    () => [
      {
        label: "Total Products",
        value: summary?.products ?? "--",
        change: "+4.3%",
        icon: Package,
        tone: "bg-blue-50 text-blue-600 dark:bg-blue-500/10"
      },
      {
        label: "Low Stock",
        value: summary?.lowStock ?? "--",
        change: "-1.2%",
        icon: AlertTriangle,
        tone: "bg-amber-50 text-amber-600 dark:bg-amber-500/10"
      },
      {
        label: "Total Sales",
        value: "$84.2k",
        change: "+8.1%",
        icon: TrendingUp,
        tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
      },
      {
        label: "Total Orders",
        value: "1,240",
        change: "+2.4%",
        icon: ShoppingCart,
        tone: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10"
      }
    ],
    [summary]
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Real-time visibility into inventory and team productivity.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {!summary &&
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={`skeleton-${idx}`} className="card p-6">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="mt-4 h-10 w-32" />
              <Skeleton className="mt-6 h-4 w-20" />
            </div>
          ))}
        {summary &&
          cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
                    <h3 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">
                      {card.value}
                    </h3>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-full ${card.tone}`}>
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                </div>
                <p className="mt-4 text-xs text-emerald-600">{card.change} vs last month</p>
              </div>
            );
          })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Sales Over Time</h3>
              <p className="text-sm text-slate-500">Last 6 months</p>
            </div>
          </div>
          <div className="mt-6">
            <Suspense fallback={<Skeleton className="h-64 w-full" />}>
              <SalesLineChart data={chartData?.salesSeries || []} />
            </Suspense>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Stock Status</h3>
          <p className="text-sm text-slate-500">In stock vs low stock</p>
          <div className="mt-6">
            <Suspense fallback={<Skeleton className="h-64 w-full" />}>
              <StockDonutChart data={chartData?.stockSeries || []} />
            </Suspense>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold">Monthly Revenue</h3>
          <p className="text-sm text-slate-500">Actual vs target</p>
          <div className="mt-6">
            <Suspense fallback={<Skeleton className="h-64 w-full" />}>
              <RevenueBarChart data={chartData?.salesSeries || []} />
            </Suspense>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Recent Activity</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            {recent.length === 0 && <li>No activity yet.</li>}
            {recent.map((log) => (
              <li key={log._id} className="rounded-xl border border-slate-100 px-4 py-3 dark:border-slate-800">
                {log.message}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
