
import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  getMonthlyUserGrowth,
  type MonthlyUserGrowth,
} from '../../services/analyticsService';

const UserGrowthChart = () => {
  const [data, setData] = useState<MonthlyUserGrowth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUserGrowth = async () => {
      try {
        const result = await getMonthlyUserGrowth();
        setData(result);
      } catch (err) {
        console.error('User growth chart error:', err);
        setError('Unable to load user growth data.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserGrowth();
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-500">
        Loading user growth...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 text-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          User Growth
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          New user registrations over the last 6 months
        </p>
      </div>

      <div className="h-80 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 15, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id="userGrowthGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 12 }}
              interval={0}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 12 }}
              width={35}
            />

            <Tooltip
              formatter={(value) => [
                `${Number(value)} users`,
                'New Users',
              ]}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
              }}
            />

            <Area
              type="monotone"
              dataKey="users"
              stroke="#10b981"
              strokeWidth={3}
              fill="url(#userGrowthGradient)"
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default UserGrowthChart;
