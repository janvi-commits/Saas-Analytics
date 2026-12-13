
import { useEffect, useState } from 'react';
import {
  IndianRupee,
  CreditCard,
  Users,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

import api from '../../services/api';

// Types
interface DashboardStats {
  totalUsers: number;
  newUsers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  mrr: number;
}

interface MonthlyRevenue {
  month: string;
  revenue: number;
}

interface PopulatedUser {
  name: string;
  email: string;
}

interface PopulatedSubscription {
  plan: string;
  billing_cycle: string;
  status: string;
}

interface Transaction {
  _id: string;
  userId: PopulatedUser | string | null;
  subscriptionId: PopulatedSubscription | string | null;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  paymentGateway: string;
  date: string;
}

interface Pagination {
  totalTransactions: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

const ITEMS_PER_PAGE = 10;

// Currency formatter
const formatCurrency = (amount: number, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

// Date formatter
const formatDate = (date: string) => {
  if (!date) return '-';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

// Stat Card
const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-50">{title}</p>
        <h2 className="mt-3 text-2xl font-bold text-gray-800 dark:text-gray-50">
          {value}
        </h2>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
      </div>

      <div className="rounded-lg bg-indigo-50 p-3">
        <Icon size={22} className="text-indigo-600" />
      </div>
    </div>
  </div>
);

// Transaction status badge
const StatusBadge = ({ status }: { status: Transaction['status'] }) => {
  const styles = {
    paid: 'bg-green-50 text-green-700',
    pending: 'bg-yellow-50 text-yellow-700',
    failed: 'bg-red-50 text-red-700',
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
};

const Revenue = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const [page, setPage] = useState(1);

  const [statsLoading, setStatsLoading] = useState(true);
  const [transactionsLoading, setTransactionsLoading] = useState(true);

  const [statsError, setStatsError] = useState('');
  const [transactionsError, setTransactionsError] = useState('');

  // Fetch revenue stats and chart data
  const fetchRevenueOverview = async () => {
    try {
      setStatsLoading(true);
      setStatsError('');

      const [statsResponse, revenueResponse] = await Promise.all([
        api.get('/analytics/stats'),
        api.get('/analytics/revenue/monthly'),
      ]);

      setStats(statsResponse.data.data);
      setMonthlyRevenue(revenueResponse.data.data);
    } catch (error) {
      console.error('Revenue overview error:', error);
      setStatsError('Unable to load revenue overview. Please try again.');
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch recent transactions
  const fetchTransactions = async (currentPage: number) => {
    try {
      setTransactionsLoading(true);
      setTransactionsError('');

      const response = await api.get('/transaction/recent', {
        params: {
          page: currentPage,
          limit: ITEMS_PER_PAGE,
        },
      });

      setTransactions(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Transactions error:', error);
      setTransactionsError('Unable to load transactions. Please try again.');
    } finally {
      setTransactionsLoading(false);
    }
  };

  // Initial overview API calls
  useEffect(() => {
    fetchRevenueOverview();
  }, []);

  // Transactions API call whenever page changes
  useEffect(() => {
    fetchTransactions(page);
  }, [page]);

  const handleRefresh = () => {
    fetchRevenueOverview();
    fetchTransactions(page);
  };

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-300">
            Revenue Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your revenue, subscriptions and payment transactions.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={statsLoading || transactionsLoading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={
              statsLoading || transactionsLoading ? 'animate-spin' : ''
            }
          />
          Refresh
        </button>
      </div>

      {/* Overview Error */}
      {statsError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {statsError}
          </div>

          <button
            onClick={fetchRevenueOverview}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Revenue Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

        <StatCard
          title="Total Revenue"
          value={
            statsLoading
              ? 'Loading...'
              : formatCurrency(stats?.totalRevenue ?? 0)
          }
          subtitle="Lifetime paid revenue"
          icon={IndianRupee}
        />

        <StatCard
          title="Monthly Recurring Revenue"
          value={
            statsLoading
              ? 'Loading...'
              : formatCurrency(stats?.mrr ?? 0)
          }
          subtitle="Estimated monthly recurring revenue"
          icon={TrendingUp}
        />

        <StatCard
          title="Active Subscriptions"
          value={
            statsLoading
              ? 'Loading...'
              : (stats?.activeSubscriptions ?? 0).toLocaleString('en-IN')
          }
          subtitle="Currently active subscriptions"
          icon={CreditCard}
        />
      </div>

      {/* Additional Revenue Information */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3">
              <Users size={21} className="text-blue-600" />
            </div>

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-50">Total Users</p>
              <h3 className="mt-1 text-xl font-bold text-gray-800 dark:text-gray-50">
                {statsLoading
                  ? 'Loading...'
                  : (stats?.totalUsers ?? 0).toLocaleString('en-IN')}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-3">
              <TrendingUp size={21} className="text-purple-600" />
            </div>

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-50">New Users</p>
              <h3 className="mt-1 text-xl font-bold text-gray-800 dark:text-gray-50">
                {statsLoading
                  ? 'Loading...'
                  : (stats?.newUsers ?? 0).toLocaleString('en-IN')}
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Last 30 days
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-800">
            Monthly Revenue
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Revenue generated from paid transactions over the last 6 months.
          </p>
        </div>

        {statsLoading ? (
          <div className="flex h-80 items-center justify-center text-sm text-gray-400">
            Loading revenue chart...
          </div>
        ) : monthlyRevenue.length === 0 ? (
          <div className="flex h-80 items-center justify-center text-sm text-gray-500">
            No revenue data available.
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyRevenue}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E7EB"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  tickFormatter={(value) =>
                    `₹${Number(value).toLocaleString('en-IN')}`
                  }
                  width={85}
                />

                <Tooltip
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    'Revenue',
                  ]}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                  }}
                />

                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#6366F1"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={55}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center ">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">
              Recent Transactions
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              View your latest customer payments.
            </p>
          </div>

          <span className="text-sm text-gray-500">
            {pagination?.totalTransactions ?? 0} total transactions
          </span>
        </div>

        {transactionsError && (
          <div className="flex items-center justify-between gap-3 bg-red-50 p-4 text-sm text-red-700">
            <span>{transactionsError}</span>

            <button
              onClick={() => fetchTransactions(page)}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-212.5 text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Customer
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Plan
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Amount
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Payment Method
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Status
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Date
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {transactionsLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    Loading transactions...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    No transactions found.
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => {
                  const customer =
                    typeof transaction.userId === 'object' &&
                    transaction.userId !== null
                      ? transaction.userId
                      : null;

                  const subscription =
                    typeof transaction.subscriptionId === 'object' &&
                    transaction.subscriptionId !== null
                      ? transaction.subscriptionId
                      : null;

                  return (
                    <tr
                      key={transaction._id}
                      className="transition hover:bg-gray-50 hover:dark:bg-gray-600"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold dark:text-gray-50">
                          {customer?.name ?? 'Unknown User'}
                        </p>

                        <p className="mt-1 text-xs text-gray-00 dark:text-gray-400">
                          {customer?.email ?? '-'}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium capitalize text-gray-700 dark:text-gray-50">
                          {subscription?.plan ?? '-'}
                        </p>

                        <p className="mt-1 text-xs capitalize text-gray-500 dark:text-gray-400">
                          {subscription?.billing_cycle ?? '-'}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-800 dark:text-gray-50">
                        {formatCurrency(
                          transaction.amount,
                          transaction.currency || 'INR'
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm capitalize text-gray-600 dark:text-gray-50">
                        {transaction.paymentGateway}
                      </td>

                      <td className="px-5 py-4 dark:text-gray-50">
                        <StatusBadge status={transaction.status} />
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-50">
                        {formatDate(transaction.date)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!transactionsLoading && pagination && pagination.totalPages > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row">
            <p className="text-sm text-gray-500">
              Page {pagination.currentPage} of {pagination.totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={!pagination.hasPrevPage}
                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-50"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                onClick={() =>
                  setPage((prev) =>
                    pagination.hasNextPage ? prev + 1 : prev
                  )
                }
                disabled={!pagination.hasNextPage}
                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-50"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Revenue;
