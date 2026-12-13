import { Request, Response } from "express";
import mongoose, { PipelineStage } from "mongoose";
import { Usage } from "../models/Usage";
import Subscription from "../models/Subscription";

type FeatureName =
  | "reportsGenerated"
  | "exports"
  | "apiCalls"
  | "dashboardViews";

const ALLOWED_FEATURES: FeatureName[] = [
  "reportsGenerated",
  "exports",
  "apiCalls",
  "dashboardViews",
];

// Escape special regex characters in search
const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ----------------------------------
// 1. Log Usage
// ----------------------------------

export const  logUsage = async (req: Request, res: Response) => {
  try {
const rawUserId = req.user?.userId;
console.log("Working API user:", req.user);
if (!rawUserId) {
  return res.status(401).json({
    success: false,
    message: "User information not found in request",
  });
}

if (!mongoose.isValidObjectId(rawUserId)) {
  return res.status(401).json({
    success: false,
    message: "Invalid authenticated user ID",
  });
}

    const userId = new mongoose.Types.ObjectId(rawUserId);

    const { subscriptionId: rawSubscriptionId, featureName } = req.body as {
      subscriptionId?: string;
      featureName?: FeatureName;
    };

    if (!rawSubscriptionId || !mongoose.isValidObjectId(rawSubscriptionId)) {
      return res.status(400).json({
        success: false,
        message: "Valid subscriptionId is required",
      });
    }

    const subscriptionId = new mongoose.Types.ObjectId(rawSubscriptionId);

    if (
      featureName !== undefined &&
      !ALLOWED_FEATURES.includes(featureName)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid feature name",
      });
    }

    // Verify user's active subscription
    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      user: userId,
      status: "active",
    });

    if (!subscription) {
      return res.status(403).json({
        success: false,
        message: "No active subscription found",
      });
    }

    // Use UTC start of the current day
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);

    const inc: Record<string, number> = {
      sessions: 1,
    };

    if (featureName) {
      inc[`featureUsage.${featureName}`] = 1;
    }

    const usage = await Usage.findOneAndUpdate(
      {
        userId,
        subscriptionId,
        date,
      },
      {
        $setOnInsert: { date },
        $inc: inc,
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Usage tracked successfully",
      data: usage,
    });
  } catch (error) {
    console.error("Usage tracking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to track usage",
    });
  }
};

// ----------------------------------
// 2. Get Logged-in User Usage
// ----------------------------------


export const getMyUsageStats = async (req: Request, res: Response) => {
  try {
    const rawUserId = req.user?.userId;

    if (!rawUserId || !mongoose.isValidObjectId(rawUserId)) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const userId = new mongoose.Types.ObjectId(rawUserId);

    // Last 30 days, including today (UTC)
    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - 29);

    const usageRecords = await Usage.find({
      userId,
      date: { $gte: startDate },
    })
      .sort({ date: -1 })
      .lean();

    // Group records by date
    const dailyMap = new Map<
      string,
      { sessions: number; dashboardViews: number }
    >();

    usageRecords.forEach((record) => {
      const dateKey = new Date(record.date).toISOString().slice(0, 10);

      const existing = dailyMap.get(dateKey) || {
        sessions: 0,
        dashboardViews: 0,
      };

      existing.sessions += record.sessions || 0;
      existing.dashboardViews +=
  record.featureUsage?.get("dashboardViews") || 0;

      dailyMap.set(dateKey, existing);
    });

    // Generate all 30 days, including days with zero usage
    const dailyTrend = [];

    for (let i = 0; i < 30; i++) {
      const currentDate = new Date(startDate);
      currentDate.setUTCDate(startDate.getUTCDate() + i);

      const dateKey = currentDate.toISOString().slice(0, 10);

      const usage = dailyMap.get(dateKey) || {
        sessions: 0,
        dashboardViews: 0,
      };

      dailyTrend.push({
        date: dateKey,
        sessions: usage.sessions,
        dashboardViews: usage.dashboardViews,
      });
    }

    // Calculate summary
    const totalSessions = dailyTrend.reduce(
      (total, item) => total + item.sessions,
      0
    );

    const totalDashboardViews = dailyTrend.reduce(
      (total, item) => total + item.dashboardViews,
      0
    );

    const activeDays = dailyTrend.filter(
      (item) => item.sessions > 0 || item.dashboardViews > 0
    ).length;

    const lastActiveRecord = usageRecords[0];

    const recentActivity = [...dailyTrend]
      .filter((item) => item.sessions > 0 || item.dashboardViews > 0)
      .reverse()
      .slice(0, 7);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalSessions,
          dashboardViews: totalDashboardViews,
          activeDays,
          lastActive: lastActiveRecord?.date || null,
        },
        dailyTrend,
        recentActivity,
      },
    });
  } catch (error) {
    console.error("User usage error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch usage statistics",
    });
  }
};


// ----------------------------------
// 3. Admin Usage Analytics
// ----------------------------------




export const getAdminUsageStats = async (req: Request, res: Response) => {
  try {
    // 1. Date filter
    const requestedDays = Number(req.query.days) || 30;
    const allowedDays = [7, 30, 90];
    const days = allowedDays.includes(requestedDays) ? requestedDays : 30;

    // 2. Pagination
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    // 3. Search
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    // 4. Date range
    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

    const endDate = new Date();

    // 5. Search condition
    const userSearchStage: PipelineStage.FacetPipelineStage[] = search
      ? [
          {
            $match: {
              $or: [
                { name: { $regex: escapeRegex(search), $options: "i" } },
                { email: { $regex: escapeRegex(search), $options: "i" } },
                { company: { $regex: escapeRegex(search), $options: "i" } },
              ],
            },
          },
        ]
      : [];

    // 6. User-wise usage pipeline
    const usersPipeline = [
      {
        $group: {
          _id: "$userId",

          name: { $first: "$user.name" },
          email: { $first: "$user.email" },
          company: { $first: "$user.company" },

          totalSessions: { $sum: "$sessions" },

          dashboardViews: {
            $sum: {
              $ifNull: ["$featureUsage.dashboardViews", 0],
            },
          },

          lastActive: { $max: "$date" },
        },
      },

      ...userSearchStage,

      {
        $sort: {
          lastActive: -1,
        },
      },

      // Count users and apply pagination without nested $facet
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          allUsers: { $push: "$$ROOT" },
        },
      },

      {
        $project: {
          _id: 0,
          totalUsers: 1,
          items: {
            $slice: ["$allUsers", skip, limit],
          },
        },
      },
    ] as unknown as PipelineStage.FacetPipelineStage[];

    // 7. Main aggregation pipeline
    const pipeline: PipelineStage[] = [
      {
        $match: {
          date: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },

      // Get user details
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },

      {
        $unwind: "$user",
      },

      // Only normal users, exclude admins
      {
        $match: {
          "user.role": "user",
        },
      },

      {
        $facet: {
          // A. Overall summary
          summary: [
            {
              $group: {
                _id: null,

                totalSessions: {
                  $sum: "$sessions",
                },

                dashboardViews: {
                  $sum: {
                    $ifNull: ["$featureUsage.dashboardViews", 0],
                  },
                },

                activeUsers: {
                  $addToSet: "$userId",
                },
              },
            },

            {
              $project: {
                _id: 0,
                totalSessions: 1,
                dashboardViews: 1,
                activeUsers: {
                  $size: "$activeUsers",
                },
              },
            },

            {
              $addFields: {
                averageViewsPerUser: {
                  $cond: [
                    { $gt: ["$activeUsers", 0] },
                    {
                      $round: [
                        {
                          $divide: [
                            "$dashboardViews",
                            "$activeUsers",
                          ],
                        },
                        2,
                      ],
                    },
                    0,
                  ],
                },
              },
            },
          ],

          // B. Daily usage trend
          dailyTrend: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$date",
                    timezone: "UTC",
                  },
                },

                sessions: {
                  $sum: "$sessions",
                },

                dashboardViews: {
                  $sum: {
                    $ifNull: ["$featureUsage.dashboardViews", 0],
                  },
                },
              },
            },

            {
              $sort: {
                _id: 1,
              },
            },

            {
              $project: {
                _id: 0,
                date: "$_id",
                sessions: 1,
                dashboardViews: 1,
              },
            },
          ],

          // C. User-wise usage
          users: usersPipeline,
        },
      },
    ];

    // 8. Execute aggregation
    const result = await Usage.aggregate(pipeline);

    const data = result[0] || {};

    // 9. Summary
    const summary = data.summary?.[0] || {
      totalSessions: 0,
      dashboardViews: 0,
      activeUsers: 0,
      averageViewsPerUser: 0,
    };

    // 10. Fill missing dates with zero values
    const trendMap = new Map(
      (data.dailyTrend || []).map((item: any) => [item.date, item])
    );

    const dailyTrend = [];

    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setUTCDate(date.getUTCDate() + i);

      const dateKey = date.toISOString().slice(0, 10);
      const existing: any = trendMap.get(dateKey);

      dailyTrend.push({
        date: dateKey,
        sessions: existing?.sessions || 0,
        dashboardViews: existing?.dashboardViews || 0,
      });
    }

    // 11. User-wise results
    const userResult = data.users?.[0] || {
      totalUsers: 0,
      items: [],
    };

    const totalUsers = userResult.totalUsers || 0;

    // 12. Final response
    return res.status(200).json({
      success: true,
      data: {
        summary,
        dailyTrend,
        users: userResult.items || [],
        pagination: {
          page,
          limit,
          totalUsers,
          totalPages: Math.ceil(totalUsers / limit),
        },
      },
    });
  } catch (error) {
    console.error("Admin usage analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin usage analytics",
    });
  }
};



