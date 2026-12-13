
import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  IndianRupee,
  CreditCard,
  TrendingUp,
  UserPlus,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'

import {
  getDashboardStats,
  type DashboardStats,
} from '../../services/analyticsService'

import RevenueChart from '../../components/charts/RevenueChart'
import UserGrowthChart from '../../components/charts/UserGrowthChart'

const Overview = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getDashboardStats()
      setStats(data)
    } catch (err) {
      console.error('Dashboard API Error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard statistics.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const cards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers ?? 0,
      description: 'All registered customers',
      icon: Users,
      iconStyle: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'New Users',
      value: stats?.newUsers ?? 0,
      description: 'Registered in last 30 days',
      icon: UserPlus,
      iconStyle: 'bg-sky-50 text-sky-600',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue ?? 0),
      description: 'Total collected payments',
      icon: IndianRupee,
      iconStyle: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Active Subscriptions',
      value: stats?.activeSubscriptions ?? 0,
      description: 'Currently active plans',
      icon: CreditCard,
      iconStyle: 'bg-violet-50 text-violet-600',
    },
    {
      title: 'Monthly Recurring Revenue',
      value: formatCurrency(stats?.mrr ?? 0),
      description: 'Monthly recurring revenue',
      icon: TrendingUp,
      iconStyle: 'bg-amber-50 text-amber-600',
    },
  ]

  return (
    <div className="min-h-full space-y-7">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-300">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's what's happening with your SaaS business.
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-red-500"
            />

            <div>
              <p className="text-sm font-semibold text-red-700">
                Unable to load dashboard data
              </p>

              <p className="mt-1 text-sm text-red-600">
                {error}
              </p>
            </div>
          </div>

          <button
            onClick={fetchStats}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-gray-900">
            Business Statistics
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            A quick look at your platform's performance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">

          {cards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.title}
                className="group rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                    {card.title}
                  </p>

                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconStyle}`}
                  >
                    <Icon size={21} strokeWidth={2} />
                  </div>
                </div>

                <div className="mt-5">
                  {loading ? (
                    <div className="h-8 w-28 animate-pulse rounded-lg bg-gray-100" />
                  ) : (
                    <h3 className="break-words text-2xl font-bold tracking-tight text-gray-900  dark:text-white">
                      {card.value}
                    </h3>
                  )}

                  <p className="mt-2 text-xs text-gray-500">
                    {card.description}
                  </p>
                </div>
              </div>
            )
          })}

        </div>
      </section>

      {/* Analytics Charts */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-gray-900">
            Analytics & Growth
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Track your revenue and customer growth over time.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2 dark:bg-gray-800">

          {/* Revenue Chart */}
          <div className="min-w-0 rounded-2xl border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6 dark:bg-gray-800">
            {/* <div className="mb-5">
              <h3 className="text-base font-semibold text-gray-900">
                Revenue Overview
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Monthly revenue for the last 6 months.
              </p>
            </div> */}

            <div className="min-h-75 w-full min-w-0">
              {!loading && !error && <RevenueChart />}
            </div>
          </div>

          {/* User Growth Chart */}
          <div className="min-w-0 rounded-2xl border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6 dark:bg-gray-700">
            {/* <div className="mb-5">
              <h3 className="text-base font-semibold text-gray-900">
                User Growth
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                New customer registrations over the last 6 months.
              </p>
            </div> */}

            <div className="min-h-75 w-full min-w-0">
              {!loading && !error && <UserGrowthChart />}
            </div>
          </div>

        </div>
      </section>

      {/* Loading Charts */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-95 animate-pulse rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div className="h-5 w-40 rounded bg-gray-100" />
              <div className="mt-3 h-3 w-56 rounded bg-gray-100" />
              <div className="mt-12 h-56 rounded-xl bg-gray-50" />
            </div>
          ))}
        </div>
      )}

    </div>
  )
}

export default Overview
