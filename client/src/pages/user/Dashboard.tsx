
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  CalendarDays,
  ShieldCheck,
  Wallet,
  ArrowRight,
  Receipt,
  Building2,
  UserRound,
} from 'lucide-react';

import api from '../../services/api';

interface User {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  company?: string;
  role?: string;
}

interface Subscription {
  _id: string;
  plan: string;
  billing_cycle: string | null;
  price: number;
  status: string;
  startDate?: string;
  endDate?: string | null;
}

interface Transaction {
  _id: string;
  amount: number;
  currency: string;
  status: string;
  date?: string;
  createdAt?: string;
  subscriptionId?: {
    plan?: string;
    billing_cycle?: string;
  } | string;
}

const formatDate = (date?: string | null) => {
  if (!date) return 'Not available';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available';
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatAmount = (amount: number, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
};

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');

        const storedUser = localStorage.getItem('user');

        if (!storedUser) {
          setError('User information not found. Please login again.');
          return;
        }

        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);

        const userId = parsedUser.id || parsedUser._id;

        if (!userId) {
          setError('User ID not found. Please login again.');
          return;
        }

        const results = await Promise.allSettled([
          api.get('/subscription/my'),
          api.get(`/transaction/history/${userId}?page=1&limit=5`),
        ]);

        const subscriptionResult = results[0];
        const transactionResult = results[1];

        if (subscriptionResult.status === 'fulfilled') {
          const subscriptions: Subscription[] =
            subscriptionResult.value.data.data || [];

          const currentSubscription =
            subscriptions.find((item) => item.status === 'active') ||
            subscriptions.find((item) => item.status === 'pending') ||
            subscriptions[0] ||
            null;

          setSubscription(currentSubscription);
        } else {
          console.error(
            'Subscription API Error:',
            subscriptionResult.reason
          );
        }

        if (transactionResult.status === 'fulfilled') {
          const transactions: Transaction[] =
            transactionResult.value.data.data || [];

          setTransaction(transactions[0] || null);
        } else {
          console.error(
            'Transaction API Error:',
            transactionResult.reason
          );
        }

        if (
          subscriptionResult.status === 'rejected' &&
          transactionResult.status === 'rejected'
        ) {
          setError('Unable to load dashboard data. Please try again.');
        }
      } catch (error) {
        console.error('Dashboard Error:', error);
        setError('Something went wrong while loading your dashboard.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="mt-3 text-sm text-gray-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  const planName = subscription?.plan
    ? subscription.plan.charAt(0).toUpperCase() +
      subscription.plan.slice(1)
    : 'No Plan';

  const status = subscription?.status || 'Not available';

  const statusColor =
    status === 'active'
      ? 'bg-green-100 text-green-700'
      : status === 'pending'
      ? 'bg-yellow-100 text-yellow-700'
      : status === 'expired'
      ? 'bg-red-100 text-red-700'
      : 'bg-gray-100 text-gray-600';

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Welcome Section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl dark:text-gray-200">
            Welcome back, {user?.name || 'User'}!
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage your account and keep track of your subscription.
          </p>
        </div>

        <Link
          to="/user/subscription"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Manage Subscription
          <ArrowRight size={17} />
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Account Information */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm  dark:border-gray-700 dark:bg-gray-800 ">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-300">
              Account Information
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Your personal account details
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-50">Full Name</p>
            <p className="mt-1 text-sm text-gray-800 dark:text-gray-300">
              {user?.name || 'Not available'}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-50 ">Email Address</p>
            <p className="mt-1 text-sm break-all font-medium text-gray-800 dark:text-gray-300" >
              {user?.email || 'Not available'}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-50">Company</p>
            <p className="mt-1 text-sm flex items-center gap-2 font-medium text-gray-800 dark:text-gray-300">
              <Building2 size={16} className="text-gray-400" />
              {user?.company || 'Not provided'}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-50">Account Role</p>
            <p className="mt-1 text-sm font-medium capitalize text-gray-800 dark:text-gray-300">
              {user?.role || 'User'}
            </p>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {/* Current Plan */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm  dark:border-gray-700 dark:bg-gray-800 ">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-100">Current Plan</p>
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <CreditCard size={21} />
            </div>
          </div>

          <h3 className="mt-4 text-2xl font-bold text-gray-900 dark:text-gray-200">
            {planName}
          </h3>

          <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusColor}`}>
            {status}
          </span>
        </div>

        {/* Plan Price */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm  dark:border-gray-700 dark:bg-gray-800 ">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-300">Plan Price</p>
            <div className="rounded-xl bg-green-50 p-2.5 text-green-600">
              <Wallet size={21} />
            </div>
          </div>

          <h3 className="mt-4 text-2xl font-bold text-gray-900 dark:text-gray-200">
            {subscription
              ? formatAmount(subscription.price)
              : '—'}
          </h3>

          <p className="mt-2 text-xs capitalize text-gray-500 dark:text-gray-200">
            {subscription?.billing_cycle || 'No billing cycle'}
          </p>
        </div>

        {/* Start Date */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm  dark:border-gray-700 dark:bg-gray-800 ">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-300">Start Date</p>
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <CalendarDays size={21} />
            </div>
          </div>

          <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-200">
            {formatDate(subscription?.startDate)}
          </h3>

          <p className="mt-2 text-xs text-gray-500 dark:text-gray-100">
            Subscription start
          </p>
        </div>

        {/* Account Status */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm  dark:border-gray-700 dark:bg-gray-800 ">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-300">Account Status</p>
            <div className="rounded-xl bg-teal-50 p-2.5 text-teal-600">
              <ShieldCheck size={21} />
            </div>
          </div>

          <h3 className="mt-4 text-2xl font-bold text-gray-900 dark:text-gray-200">
            Active
          </h3>

          <p className="mt-2 text-xs text-gray-500 dark:text-gray-100">
            Your account is available
          </p>
        </div>
      </div>

      {/* Subscription Details */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-none dark:bg-gray-800 ">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-200">
              My Subscription
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Your current subscription information
            </p>
          </div>

          <Link
            to="/user/subscription"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 "
          >
            View Plans
            <ArrowRight size={16} />
          </Link>
        </div>

        {subscription ? (
          <div className="mt-6 grid gap-5 border-t border-gray-300 pt-5 sm:grid-cols-3 dark:border-gray-600">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-200">Plan Name</p>
              <p className="mt-1 font-semibold capitalize text-gray-800 dark:text-gray-100">
                {subscription.plan}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-200">Billing Cycle</p>
              <p className="mt-1 font-semibold capitalize text-gray-800 dark:text-gray-100">
                {subscription.billing_cycle || 'Not applicable'}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-200">End Date</p>
              <p className="mt-1 font-semibold text-gray-800 dark:text-gray-100">
                {subscription.status === 'pending'
                  ? 'Payment pending'
                  : subscription.endDate
                  ? formatDate(subscription.endDate)
                  : 'No expiry date'}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl bg-gray-50 p-6 text-center">
            <p className="font-medium text-gray-700">
              No subscription found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Choose a plan to get started.
            </p>
            <Link
              to="/user/subscription"
              className="mt-4 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Explore Plans
            </Link>
          </div>
        )}
      </div>

      {/* Recent Transaction */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm  dark:border-gray-700 dark:bg-gray-800 ">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              Recent Transaction
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 ">
              Your latest payment information
            </p>
          </div>

          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <Receipt size={22} />
          </div>
        </div>

        {transaction ? (
          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center dark:border-gray-600">
            <div>
              <p className="font-semibold text-gray-800 dark:text-gray-200">
                {typeof transaction.subscriptionId === 'object'
                  ? `${transaction.subscriptionId?.plan || 'Subscription'} Plan`
                  : 'Subscription Payment'}
              </p>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {formatDate(transaction.date || transaction.createdAt)}
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-xl font-bold text-gray-900 dark:text-gray-200">
                {formatAmount(transaction.amount, transaction.currency)}
              </p>

              <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                transaction.status === 'paid'
                  ? 'bg-green-100 text-green-700'
                  : transaction.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {transaction.status}
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-5 border-t border-gray-100 pt-5 text-sm text-gray-500">
            No transactions available yet.
          </p>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
