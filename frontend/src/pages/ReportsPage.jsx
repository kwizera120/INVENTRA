import { lazy, Suspense, useEffect, useState } from "react";
import api from "../utils/api.js";
import Skeleton from "../components/Skeleton.jsx";

const SalesLineChart = lazy(() =>
  import("../components/Charts.jsx").then((m) => ({ default: m.SalesLineChart }))
);
const RevenueBarChart = lazy(() =>
  import("../components/Charts.jsx").then((m) => ({ default: m.RevenueBarChart }))
);
const CategoryPieChart = lazy(() =>
  import("../components/Charts.jsx").then((m) => ({ default: m.CategoryPieChart }))
);
const RevenueAreaChart = lazy(() =>
  import("../components/Charts.jsx").then((m) => ({ default: m.RevenueAreaChart }))
);
const StockDonutChart = lazy(() =>
  import("../components/Charts.jsx").then((m) => ({ default: m.StockDonutChart }))
);

export default function ReportsPage() {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data }, { data: charts }] = await Promise.all([
          api.get("/reports/summary"),
          api.get("/reports/charts")
        ]);
        setSummary(data);
        setChartData(charts);
      } catch {
        setSummary(null);
        setChartData(null);
      }
    };
    load();
  }, []);

  const download = async (url, filename) => {
    const response = await api.get(url, { responseType: "blob" });
    const blobUrl = window.URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Reports</h2>
          <p className="text-sm text-slate-500">Export operational insights.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm sm:w-auto"
            onClick={() => download("/reports/export/summary.csv", "summary.csv")}
          >
            Export CSV
          </button>
          <button
            className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm sm:w-auto"
            onClick={() => download("/reports/export/summary.pdf", "summary.pdf")}
          >
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Stock Report</h3>
          <p className="mt-2 text-sm text-slate-500">Inventory valuation and low stock summary.</p>
          <div className="mt-4 text-sm text-slate-700 dark:text-slate-200">
            Total products: {summary?.products ?? "-"}
          </div>
          <div className="text-sm text-slate-700 dark:text-slate-200">Low stock: {summary?.lowStock ?? "-"}</div>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Task Completion</h3>
          <p className="mt-2 text-sm text-slate-500">Team output and SLA tracking.</p>
          <div className="mt-4 text-sm text-slate-700 dark:text-slate-200">
            Pending: {summary?.pendingTasks ?? "-"}
          </div>
          <div className="text-sm text-slate-700 dark:text-slate-200">Completed: {summary?.completedTasks ?? "-"}</div>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Employee Performance</h3>
          <p className="mt-2 text-sm text-slate-500">KPIs by role and shift.</p>
          <div className="mt-4 text-sm text-slate-700 dark:text-slate-200">
            Active employees: {summary?.employees ?? "-"}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Sales Over Time</h3>
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <SalesLineChart data={chartData?.salesSeries || []} />
          </Suspense>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Monthly Revenue</h3>
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <RevenueBarChart data={chartData?.salesSeries || []} />
          </Suspense>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Inventory Distribution</h3>
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <CategoryPieChart data={chartData?.categorySeries || []} />
          </Suspense>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold">Revenue Growth</h3>
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <RevenueAreaChart data={chartData?.salesSeries || []} />
          </Suspense>
        </div>
        <div className="card p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold">Stock Status</h3>
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <StockDonutChart data={chartData?.stockSeries || []} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}