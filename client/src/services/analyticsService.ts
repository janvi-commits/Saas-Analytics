
import api from './api';

// Dashboard Statistics
export interface DashboardStats {
  totalUsers: number;
  newUsers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  mrr: number;
}

interface StatsResponse {
  success: boolean;
  data: DashboardStats;
  message?: string;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await api.get<StatsResponse>('/analytics/stats');

  if (!response.data.success) {
    throw new Error(
      response.data.message || 'Failed to fetch dashboard stats'
    );
  }

  return response.data.data;
}

// Monthly Revenue
export interface MonthlyRevenue {
  month: string;
  revenue: number;
}

interface MonthlyRevenueResponse {
  success: boolean;
  data: MonthlyRevenue[];
  message?: string;
}

export const getMonthlyRevenue = async (): Promise<MonthlyRevenue[]> => {
  const response = await api.get<MonthlyRevenueResponse>(
    '/analytics/revenue/monthly'
  );

  if (!response.data.success) {
    throw new Error(
      response.data.message || 'Failed to fetch monthly revenue'
    );
  }

  return response.data.data;
};

// Monthly User Growth
export interface MonthlyUserGrowth {
  month: string;
  users: number;
}

interface MonthlyUserGrowthResponse {
  success: boolean;
  data: MonthlyUserGrowth[];
  message?: string;
}

export const getMonthlyUserGrowth = async (): Promise<MonthlyUserGrowth[]> => {
  const response = await api.get<MonthlyUserGrowthResponse>(
    '/analytics/users/monthly'
  );

  if (!response.data.success) {
    throw new Error(
      response.data.message || 'Failed to fetch monthly user growth'
    );
  }

  return response.data.data;
};
