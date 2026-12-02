
import { useEffect, useState } from 'react'
import {
  Users,
  IndianRupee,
  CreditCard,
  TrendingUp,
  UserPlus,
} from 'lucide-react'

import {
  getDashboardStats,
  type DashboardStats,
} from '../../services/analyticsService'

import RevenueChart from '../../components/charts/RevenueChart';
import UserGrowthChart from '../../components/charts/UserGrowthChart';

const Overview = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStats = async () => {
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
            : 'Something went wrong'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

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
      icon: Users,
      description: 'All registered users',
    },
    {
      title: 'New Users',
      value: stats?.newUsers ?? 0,
      icon: UserPlus,
      description: 'Last 30 days',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue ?? 0),
      icon: IndianRupee,
      description: 'Total collected revenue',
    },
    {
      title: 'Active Subscriptions',
      value: stats?.activeSubscriptions ?? 0,
      icon: CreditCard,
      description: 'Currently active plans',
    },
    {
      title: 'Monthly Recurring Revenue',
      value: formatCurrency(stats?.mrr ?? 0),
      icon: TrendingUp,
      description: 'Monthly recurring revenue',
    },
  ]

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Overview
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Here's an overview of your SaaS business.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-10 text-center text-gray-500">
          Loading dashboard statistics...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <Icon size={21} />
                  </div>
                </div>

                <h2 className="mt-5 text-2xl font-bold text-gray-900">
                  {card.value}
                </h2>

                <p className="mt-2 text-xs text-gray-500">
                  {card.description}
                </p>
              </div>
            )
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="flex min-h-72 items-center justify-center rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-400">
           <RevenueChart />
          </p>
        </div>

        <div className="flex min-h-72 items-center justify-center rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-400">
           <UserGrowthChart />
          </p>
        </div>
      </div>

    </div>
  )
}

export default Overview
