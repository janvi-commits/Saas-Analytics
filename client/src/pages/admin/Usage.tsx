
import { useEffect, useState } from "react";
import {
  Activity,
  LayoutDashboard,
  CalendarDays,
  Clock3,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import api from "../../services/api";

interface UsageSummary {
  totalSessions: number;
  dashboardViews: number;
  activeDays: number;
  lastActive: string | null;
}

interface DailyUsage {
  date: string;
  sessions: number;
  dashboardViews: number;
}

interface UsageData {
  summary: UsageSummary;
  dailyTrend: DailyUsage[];
  recentActivity: DailyUsage[];
}

const Usage = () => {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsage = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/usage/me");

      if (!response.data.success) {
        throw new Error("Unable to fetch usage data");
      }

      setUsage(response.data.data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load usage statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsage();
  }, []);

  const formatDate = (date: string | null) => {
    if (!date) return "No activity yet";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatChartDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  };

  const stats = [
    {
      title: "Total Sessions",
      value: usage?.summary.totalSessions ?? 0,
      description: "Recorded activity sessions",
      icon: Activity,
      iconStyle: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Dashboard Views",
      value: usage?.summary.dashboardViews ?? 0,
      description: "Total dashboard visits",
      icon: LayoutDashboard,
      iconStyle: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active Days",
      value: usage?.summary.activeDays ?? 0,
      description: "Days with recorded activity",
      icon: CalendarDays,
      iconStyle: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Last Active",
      value: formatDate(usage?.summary.lastActive ?? null),
      description: "Most recent recorded activity",
      icon: Clock3,
      iconStyle: "bg-orange-100 text-orange-600",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <RefreshCw className="animate-spin" size={20} />
          Loading usage statistics...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <p className="font-medium text-red-700">{error}</p>

        <button
          onClick={fetchUsage}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Usage Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track your account activity and usage statistics.
          </p>
        </div>

        <button
          onClick={fetchUsage}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.iconStyle}`}
                >
                  <Icon size={23} />
                </div>
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {stat.title}
              </p>

              <h2
                className={`mt-1 font-bold text-gray-900 ${
                  stat.title === "Last Active"
                    ? "text-lg"
                    : "text-3xl"
                }`}
              >
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-gray-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Daily Usage Chart */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Daily Usage Trend
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your daily activity over the last 30 days.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-600">
            <TrendingUp size={15} />
            Last 30 Days
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={usage?.dailyTrend ?? []}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatChartDate}
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                interval={4}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                labelFormatter={(label) =>
                  formatDate(String(label))
                }
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                }}
              />

              <Bar
                dataKey="sessions"
                name="Sessions"
                fill="#6366f1"
                radius={[5, 5, 0, 0]}
                maxBarSize={28}
              />

              <Bar
                dataKey="dashboardViews"
                name="Dashboard Views"
                fill="#38bdf8"
                radius={[5, 5, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-6 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-indigo-500" />
            Sessions
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-sky-400" />
            Dashboard Views
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-5 sm:px-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your latest recorded activity.
          </p>
        </div>

        {!usage?.recentActivity.length ? (
          <div className="px-6 py-12 text-center">
            <Activity
              size={35}
              className="mx-auto mb-3 text-gray-300"
            />

            <p className="font-medium text-gray-700">
              No activity recorded yet
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Your usage history will appear here as you use the platform.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Sessions</th>
                  <th className="px-6 py-4">Dashboard Views</th>
                  <th className="px-6 py-4">Activity Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {usage.recentActivity.map((item) => (
                  <tr
                    key={item.date}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 font-medium text-gray-700">
                      {formatDate(item.date)}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {item.sessions}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {item.dashboardViews}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400">
        Usage statistics are based on recorded activity from the last 30 days.
      </p>
    </div>
  );
};

export default Usage;
