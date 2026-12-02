
import { Request, Response } from "express";
import mongoose from "mongoose";
import { Usage } from "../models/Usage";
import Subscription from "../models/Subscription";

// Backend-controlled feature names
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

// Log a successful user session or feature action
export const logUsage = async (
  req: Request,
  res: Response
) => {
  try {
    // Assumes auth middleware sets req.user.id
    const userId = new mongoose.Types.ObjectId(req.params.userId as string);
    const { subscriptionId, featureName } = req.body as {
      subscriptionId?: string;
      featureName?: FeatureName;
    };

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (
      !subscriptionId ||
      !mongoose.Types.ObjectId.isValid(subscriptionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid subscriptionId is required",
      });
    }

    if (
      featureName !== undefined &&
      !ALLOWED_FEATURES.includes(featureName)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid feature name",
      });
    }

    // Confirm that this subscription belongs to the user.
    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      user: userId,
      status: "active",
    });

    if (!subscription) {
      return res.status(403).json({
        success: false,
        message: "No active subscription found for this user",
      });
    }

    // Normalize to the start of the current day.
    const date = new Date();
    date.setHours(0, 0, 0, 0);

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

// Get the latest 30 daily usage records for a user
export const getUserUsageStats = async (
  req: Request,
  res: Response
) => {
  try {
    const userId  =new mongoose.Types.ObjectId(req.params.userId as string) ;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId",
      });
    }

    const usageData = await Usage.find({ userId })
      .populate("subscriptionId", "plan status")
      .sort({ date: -1 })
      .limit(30)
      .lean();

    return res.status(200).json({
      success: true,
      data: usageData,
    });
  } catch (error) {
    console.error("Usage stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch usage statistics",
    });
  }
};
