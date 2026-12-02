   
import api from './api';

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
    const baseUrl = import.meta.env.VITE_API_URL;

    if (!baseUrl) {
      throw new Error("VITE_API_URL is not configured");
    }

    const response = await fetch(`${baseUrl}/analytics/stats`);

    const result: StatsResponse = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to fetch dashboard stats");
    }

    return result.data;
  }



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
