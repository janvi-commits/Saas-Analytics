
// client/src/pages/admin/Subscriptions.tsx

import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  CreditCard,
  Users,
  CheckCircle,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
  X,
  Pencil,
} from 'lucide-react';
import api from '../../services/api';

type Plan = 'free' | 'pro' | 'enterprise';
type BillingCycle = 'monthly' | 'yearly' | null;
type Status =
  | 'pending'
  | 'active'
  | 'expired'
  | 'cancelled'
  | 'past_due';

interface SubscriptionUser {
  _id: string;
  name: string;
  email: string;
  company?: string;
}

interface Subscription {
  _id: string;
  user: SubscriptionUser | null;
  plan: Plan;
  billing_cycle: BillingCycle;
  price: number;
  status: Status;
  startDate: string;
  endDate: string | null;
}

const PAGE_SIZE = 8;

const formatDate = (date: string | null) => {
  if (!date) return '—';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);

const statusStyles: Record<Status, string> = {
  active: 'bg-green-50 text-green-700',
  pending: 'bg-amber-50 text-amber-700',
  expired: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-50 text-red-700',
  past_due: 'bg-orange-50 text-orange-700',
};

const planStyles: Record<Plan, string> = {
  free: 'bg-gray-100 text-gray-700',
  pro: 'bg-blue-50 text-blue-700',
  enterprise: 'bg-purple-50 text-purple-700',
};

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null);

  const [editPlan, setEditPlan] = useState<Plan>('free');
  const [editCycle, setEditCycle] = useState<BillingCycle>(null);
  const [editStatus, setEditStatus] = useState<Status>('active');
  const [editStartDate, setEditStartDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/subscription');

      if (!response.data.success) {
        throw new Error(
          response.data.message || 'Unable to fetch subscriptions'
        );
      }

      setSubscriptions(response.data.data || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Something went wrong while fetching subscriptions'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  // Summary cards
  const stats = useMemo(() => {
    return {
      total: subscriptions.length,
      active: subscriptions.filter((s) => s.status === 'active').length,
      pending: subscriptions.filter((s) => s.status === 'pending').length,
      expired: subscriptions.filter(
        (s) => s.status === 'expired' || s.status === 'cancelled'
      ).length,
      free: subscriptions.filter((s) => s.plan === 'free').length,
      pro: subscriptions.filter((s) => s.plan === 'pro').length,
      enterprise: subscriptions.filter(
        (s) => s.plan === 'enterprise'
      ).length,
    };
  }, [subscriptions]);

  // Search and filters
  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((subscription) => {
      const customerName = subscription.user?.name || '';
      const customerEmail = subscription.user?.email || '';

      const matchesSearch =
        customerName.toLowerCase().includes(search.toLowerCase()) ||
        customerEmail.toLowerCase().includes(search.toLowerCase());

      const matchesPlan =
        planFilter === 'all' || subscription.plan === planFilter;

      const matchesStatus =
        statusFilter === 'all' || subscription.status === statusFilter;

      return matchesSearch && matchesPlan && matchesStatus;
    });
  }, [subscriptions, search, planFilter, statusFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubscriptions.length / PAGE_SIZE)
  );

  const paginatedSubscriptions = filteredSubscriptions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, planFilter, statusFilter]);

  const openEditModal = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setEditPlan(subscription.plan);
    setEditCycle(subscription.billing_cycle);
    setEditStatus(subscription.status);
    setEditStartDate(
      subscription.startDate
        ? new Date(subscription.startDate).toISOString().slice(0, 10)
        : ''
    );
    setEditError('');
  };

  const handleUpdate = async () => {
    if (!selectedSubscription) return;

    if (editPlan !== 'free' && !editCycle) {
      setEditError('Please select a billing cycle.');
      return;
    }

    if (!editStartDate) {
      setEditError('Please select a start date.');
      return;
    }

    try {
      setSaving(true);
      setEditError('');

      const response = await api.put(
        `/subscription/${selectedSubscription._id}`,
        {
          plan: editPlan,
          billing_cycle: editPlan === 'free' ? null : editCycle,
          status: editStatus,
          startDate: editStartDate,
        }
      );

      if (!response.data.success) {
        throw new Error(
          response.data.message || 'Subscription update failed'
        );
      }

      await fetchSubscriptions();
      setSelectedSubscription(null);
    } catch (err: any) {
      setEditError(
        err.response?.data?.message ||
          err.message ||
          'Unable to update subscription'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-gray-200">
              Subscriptions
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage plans, billing cycles and customer subscriptions.
            </p>
          </div>

          <button
            onClick={fetchSubscriptions}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
            <button
              onClick={fetchSubscriptions}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ">
          <StatCard
            title="Total Subscriptions"
            value={stats.total}
            icon={<CreditCard size={20} />}
            iconBg="bg-blue-50 text-blue-600"
          />
          <StatCard
            title="Active Subscriptions"
            value={stats.active}
            icon={<CheckCircle size={20} />}
            iconBg="bg-green-50 text-green-600"
          />
          <StatCard
            title="Pending Subscriptions"
            value={stats.pending}
            icon={<Clock size={20} />}
            iconBg="bg-amber-50 text-amber-600"
          />
          <StatCard
            title="Expired / Cancelled"
            value={stats.expired}
            icon={<XCircle size={20} />}
            iconBg="bg-red-50 text-red-600"
          />
        </div>

        {/* Plan breakdown */}
        <div className="rounded-xl bg-white p-5 shadow-sm  dark:bg-gray-800">
          <div className="mb-4 flex items-center gap-2">
            <Users size={19} className="text-slate-500" />
            <h2 className="font-semibold text-slate-900 dark:text-gray-200">
              Plan Distribution
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <PlanCount title="Free Plan" count={stats.free} color="bg-slate-400" />
            <PlanCount title="Pro Plan" count={stats.pro} color="bg-blue-500" />
            <PlanCount
              title="Enterprise Plan"
              count={stats.enterprise}
              color="bg-purple-500"
            />
          </div>
        </div>

        {/* Table section */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between dark:bg-gray-900">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-gray-200">
                All Subscriptions
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredSubscriptions.length} subscription(s) found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer..."
                  className="w-full rounded-lg py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-56 dark:bg-gray-600 dark:text-gray-100"
                />
              </div>

              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
              >
                <option value="all">All Plans</option>
                <option value="free">Free</option>
                <option value="pro">Pro</option>
                <option value="enterprise">Enterprise</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="expired">Expired</option>
                <option value="cancelled">Cancelled</option>
                <option value="past_due">Past Due</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <RefreshCw className="animate-spin text-blue-600" size={26} />
            </div>
          ) : paginatedSubscriptions.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
              <CreditCard size={34} className="mb-3 text-slate-300" />
              <h3 className="font-semibold text-slate-700">
                No subscriptions found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Subscriptions will appear here when they are available.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Customer</th>
                      <th className="px-5 py-4 font-semibold">Plan</th>
                      <th className="px-5 py-4 font-semibold">Billing</th>
                      <th className="px-5 py-4 font-semibold">Price</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Start Date</th>
                      <th className="px-5 py-4 font-semibold">End Date</th>
                      <th className="px-5 py-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedSubscriptions.map((subscription) => (
                      <tr key={subscription._id} className="hover:bg-slate-50/70 dark:bg-gray-800 dark:hover:bg-gray-600">
                        <td className="px-5 py-4 dark:text-gray-50">
                          <p className="font-medium text-slate-900 dark:text-gray-50">
                            {subscription.user?.name || 'Unknown user'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                            {subscription.user?.email || '—'}
                          </p>
                        </td>

                        <td className="px-5 py-4 dark:text-gray-50">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${planStyles[subscription.plan]}`}>
                            {subscription.plan}
                          </span>
                        </td>

                        <td className="px-5 py-4 capitalize text-slate-600 dark:text-gray-300">
                          {subscription.billing_cycle || '—'}
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-800 dark:text-gray-300">
                          {formatPrice(subscription.price)}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[subscription.status]}`}>
                            {subscription.status.replace('_', ' ')}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-600 dark:text-gray-300">
                          {formatDate(subscription.startDate)}
                        </td>

                        <td className="px-5 py-4 text-slate-600 dark:text-gray-300">
                          {formatDate(subscription.endDate)}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => openEditModal(subscription)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:bg-gray-800">
                <p className="text-sm text-slate-500">
                  Showing{' '}
                  {filteredSubscriptions.length === 0
                    ? 0
                    : (currentPage - 1) * PAGE_SIZE + 1}
                  {' '}to{' '}
                  {Math.min(currentPage * PAGE_SIZE, filteredSubscriptions.length)}
                  {' '}of {filteredSubscriptions.length}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-gray-300"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <span className="px-2 text-sm text-slate-600 dark:text-gray-300">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-gray-300"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Edit modal */}
      {selectedSubscription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Edit Subscription
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedSubscription.user?.email || 'Unknown user'}
                </p>
              </div>

              <button
                onClick={() => setSelectedSubscription(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Subscription Plan
                </label>
                <select
                  value={editPlan}
                  onChange={(e) => {
                    const nextPlan = e.target.value as Plan;
                    setEditPlan(nextPlan);

                    if (nextPlan === 'free') {
                      setEditCycle(null);
                    } else if (!editCycle) {
                      setEditCycle('monthly');
                    }
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="free">Free</option>
                  <option value="pro">Pro</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>

              {editPlan !== 'free' && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Billing Cycle
                  </label>
                  <select
                    value={editCycle || 'monthly'}
                    onChange={(e) =>
                      setEditCycle(e.target.value as BillingCycle)
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as Status)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="past_due">Past Due</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Start Date
                </label>
                <input
                  type="date"
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {editPlan !== 'free' && (
                <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                  Price:{' '}
                  <strong>
                    {formatPrice(
                      editPlan === 'pro'
                        ? editCycle === 'yearly' ? 4999 : 499
                        : editCycle === 'yearly' ? 6999 : 699
                    )}
                  </strong>
                  {' / '}
                  {editCycle}
                  <p className="mt-1 text-xs text-blue-700">
                    End date will be calculated automatically from the start date.
                  </p>
                </div>
              )}

              {editPlan === 'free' && (
                <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  Free plan has no billing cycle, price or expiry date.
                </div>
              )}

              {editError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {editError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  onClick={() => setSelectedSubscription(null)}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleUpdate}
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable summary card
function StatCard({
  title,
  value,
  icon,
  iconBg,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-transparent dark:bg-gray-800 dark:hover:border-gray-100">
      <div className="flex items-center justify-between ">
        <p className="text-sm font-medium text-slate-500 dark:text-gray-200">{title}</p>
        <div className={`rounded-lg p-2.5 ${iconBg}`}>{icon}</div>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-gray-200">{value}</p>
    </div>
  );
}

// Reusable plan distribution item
function PlanCount({
  title,
  count,
  color,
}: {
  title: string;
  count: number;
  color: string;
}) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 dark:bg-gray-700">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600 dark:text-gray-100">{title}</p>
        <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      </div>
      <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-gray-100">{count}</p>
    </div>
  );
}
