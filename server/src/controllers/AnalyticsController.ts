
import { Request, Response } from "express";
import User from "../models/User";
import Subscription from "../models/Subscription";
import Transaction from "../models/Transaction";

export const getDashboardStats = async (
  req: Request,
  res: Response
) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalUsers,
      newUsers,
      activeSubscriptions,
      revenueResult,
      activePaidSubscriptions,
    ] = await Promise.all([
      User.countDocuments(),
      
      
      User.countDocuments({
        createdAt: { $gte: thirtyDaysAgo, $lte: now },
      }),

      Subscription.countDocuments({
        status: "active",
      }),

      Transaction.aggregate([
        {
          $match: {
            status: "paid",
            currency: "INR",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),

      Subscription.find({
        status: "active",
        plan: { $in: ["pro", "enterprise"] },
      })
        .select("price billing_cycle")
        .lean(),
    ]);

    const totalRevenue = revenueResult[0]?.total ?? 0;

    const mrr = activePaidSubscriptions.reduce((total, subscription) => {
      const price = subscription.price ?? 0;

      if (subscription.billing_cycle === "monthly") {
        return total + price;
      }

      if (subscription.billing_cycle === "yearly") {
        return total + price / 12;
      }

      return total;
    }, 0);

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        newUsers,
        activeSubscriptions,
        totalRevenue,
        mrr: Math.round(mrr * 100) / 100,
      },
    });
  } catch (error: unknown) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};



export const getMonthlyRevenue = async (req: Request, res: Response) => {
  try {
    const months = 6;
    const now = new Date();

    // Current month in Indian Standard Time
    const istNow = new Date(now.getTime() + 330 * 60 * 1000);
    const currentYear = istNow.getUTCFullYear();
    const currentMonth = istNow.getUTCMonth();

    // Start of the first month in our 6-month range
    const startDate = new Date(
      Date.UTC(currentYear, currentMonth - (months - 1), 1) -
        330 * 60 * 1000
    );

    // Start of next month (exclusive upper boundary)
    const endDate = new Date(
      Date.UTC(currentYear, currentMonth + 1, 1) -
        330 * 60 * 1000
    );

    const revenueData = await Transaction.aggregate([
      {
        $match: {
          status: 'paid',
          currency: 'INR',
          date: {
            $gte: startDate,
            $lt: endDate,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m',
              date: '$date',
              timezone: 'Asia/Kolkata',
            },
          },
          revenue: { $sum: '$amount' },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Include months with zero revenue
    const data = Array.from({ length: months }, (_, index) => {
      const monthDate = new Date(
        Date.UTC(currentYear, currentMonth - (months - 1) + index, 1)
      );

      const key = `${monthDate.getUTCFullYear()}-${String(
        monthDate.getUTCMonth() + 1
      ).padStart(2, '0')}`;

      const revenue = revenueData.find((item) => item._id === key);

      return {
        month: monthDate.toLocaleDateString('en-IN', {
          month: 'short',
          timeZone: 'UTC',
        }),
        revenue: revenue?.revenue ?? 0,
      };
    });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: unknown) {
    console.error('Monthly revenue error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch monthly revenue',
    });
  }
};



export const getMonthlyUserGrowth = async (
  req: Request,
  res: Response
) => {
  try {
    const months = 6;
    const now = new Date();

    // Current month in Indian Standard Time
    const istNow = new Date(now.getTime() + 330 * 60 * 1000);
    const currentYear = istNow.getUTCFullYear();
    const currentMonth = istNow.getUTCMonth();

    const startDate = new Date(
      Date.UTC(currentYear, currentMonth - (months - 1), 1) -
        330 * 60 * 1000
    );

    const endDate = new Date(
      Date.UTC(currentYear, currentMonth + 1, 1) -
        330 * 60 * 1000
    );

    const growthData = await User.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startDate,
            $lt: endDate,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m',
              date: '$createdAt',
              timezone: 'Asia/Kolkata',
            },
          },
          users: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Include months with zero registrations
    const data = Array.from({ length: months }, (_, index) => {
      const monthDate = new Date(
        Date.UTC(currentYear, currentMonth - (months - 1) + index, 1)
      );

      const key = `${monthDate.getUTCFullYear()}-${String(
        monthDate.getUTCMonth() + 1
      ).padStart(2, '0')}`;

      const result = growthData.find((item) => item._id === key);

      return {
        month: monthDate.toLocaleDateString('en-IN', {
          month: 'short',
          timeZone: 'UTC',
        }),
        users: result?.users ?? 0,
      };
    });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: unknown) {
    console.error('Monthly user growth error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch monthly user growth',
    });
  }
};



export const getRecentTransactions = async (
  req: Request,
  res: Response
) => {
  try {
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      100
    );

    const transactions = await Transaction.find()
      .populate('userId', 'name email')
      .populate('subscriptionId', 'plan billing_cycle')
      .sort({ date: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      data: transactions,
    });
  } catch (error) {
    console.error('Recent transactions error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch recent transactions',
    });
  }
};
