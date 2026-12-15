
import { Request, Response } from "express";
import mongoose from "mongoose";
import Subscription from "../models/Subscription";

// --------------------------------------------------
// HELPER: Activate Free plan after paid plan expiry
// --------------------------------------------------

const handleSubscriptionExpiry = async (userId: string) => {
  const now = new Date();

  const activeSubscription = await Subscription.findOne({
    user: userId,
    status: "active",
  }).sort({ createdAt: -1 });

  // No active subscription
  if (!activeSubscription) {
    return null;
  }

  // Free plan does not expire
  if (activeSubscription.plan === "free") {
    return activeSubscription;
  }

  // Paid plan has not expired yet
  if (
    !activeSubscription.endDate ||
    activeSubscription.endDate > now
  ) {
    return activeSubscription;
  }

  // Paid plan has expired
  activeSubscription.status = "expired";
  await activeSubscription.save();

  // Check whether a Free subscription already exists
  const existingFreeSubscription = await Subscription.findOne({
    user: userId,
    plan: "free",
    status: "active",
  });

  if (existingFreeSubscription) {
    return existingFreeSubscription;
  }

  // Activate Free plan
  try {
    const freeSubscription = await Subscription.create({
      user: userId,
      plan: "free",
      billing_cycle: null,
      price: 0,
      status: "active",
      startDate: now,
      endDate: null,
    });

    return freeSubscription;
  } catch (error: any) {
    // Handle simultaneous requests / duplicate active index
    if (error.code === 11000) {
      return await Subscription.findOne({
        user: userId,
        status: "active",
      });
    }

    throw error;
  }
};

// --------------------------------------------------
// CREATE SUBSCRIPTION
// --------------------------------------------------

export const createSubscription = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

const { plan } = req.body;

const billing_cycle =
  plan === "free" ? null : req.body.billing_cycle;

// Validate billing cycle only for paid plans
if (
  plan !== "free" &&
  !["monthly", "yearly"].includes(billing_cycle)
) {
  return res.status(400).json({
    success: false,
    message: "Valid billing cycle is required.",
  });
}


    // Validate plan
    if (!["free", "pro", "enterprise"].includes(plan)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan.",
      });
    }

    // Validate billing cycle
    if (
      plan !== "free" &&
      !["monthly", "yearly"].includes(billing_cycle)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid billing cycle is required.",
      });
    }

    // if (plan === "free" && billing_cycle !== null) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Free plan does not require a billing cycle.",
    //   });
    // }

    // First, process an expired subscription if necessary
    const activeSubscription =
      await handleSubscriptionExpiry(userId);

    // Check pending subscription
    const pendingSubscription = await Subscription.findOne({
      user: userId,
      status: "pending",
    });

    if (pendingSubscription) {
      if (
        plan !== "free" &&
        pendingSubscription.plan === plan &&
        pendingSubscription.billing_cycle === billing_cycle
      ) {
        return res.status(200).json({
          success: true,
          message: "This subscription is already awaiting payment.",
          data: pendingSubscription,
        });
      }

      return res.status(409).json({
        success: false,
        message:
          "You already have a pending payment. Complete or resolve it before selecting another plan.",
        data: pendingSubscription,
      });
    }

    // If a paid plan is still active, block every plan change
    if (
      activeSubscription &&
      activeSubscription.plan !== "free" &&
      activeSubscription.endDate &&
      activeSubscription.endDate > new Date()
    ) {
      return res.status(409).json({
        success: false,
        message: `Your ${activeSubscription.plan} plan is active until ${activeSubscription.endDate.toDateString()}. You can select another plan after it expires.`,
        data: activeSubscription,
      });
    }

    // Handle Free plan
    if (plan === "free") {
      if (
        activeSubscription &&
        activeSubscription.plan === "free"
      ) {
        return res.status(200).json({
          success: true,
          message: "You are already using the Free plan.",
          data: activeSubscription,
        });
      }

      // Create Free plan if user has no active subscription
      const freeSubscription = await Subscription.create({
        user: userId,
        plan: "free",
        billing_cycle: null,
        price: 0,
        status: "active",
        startDate: new Date(),
        endDate: null,
      });

      return res.status(201).json({
        success: true,
        message: "Free subscription activated successfully.",
        data: freeSubscription,
      });
    }

    // Calculate price on backend
    let calculatedPrice = 0;

    if (plan === "pro") {
      calculatedPrice =
        billing_cycle === "monthly" ? 499 : 4999;
    }

    if (plan === "enterprise") {
      calculatedPrice =
        billing_cycle === "monthly" ? 699 : 6999;
    }

    // Create pending paid subscription
    // Actual validity starts only after verified payment
    const subscription = await Subscription.create({
      user: userId,
      plan,
      billing_cycle,
      price: calculatedPrice,
      status: "pending",
      startDate: new Date(),
      endDate: null,
    });

    return res.status(201).json({
      success: true,
      message: "Subscription created. Complete payment to activate it.",
      data: subscription,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "An active or pending subscription already exists for this user.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create subscription.",
      error: error.message || error,
    });
  }
};

// --------------------------------------------------
// GET ALL SUBSCRIPTIONS (ADMIN ONLY)
// --------------------------------------------------

export const getSubscriptions = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required.",
      });
    }

    const subscriptions = await Subscription.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      data: subscriptions,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscriptions.",
      error: error.message || error,
    });
  }
};



export const getMySubscription = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Process expiry before fetching current subscriptions
    await handleSubscriptionExpiry(userId);

    const subscriptions = await Subscription.find({
      user: userId,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return res.status(200).json({
      success: true,
      data: subscriptions,
    });

  } catch (error: any) {
    console.error("Get My Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your subscription.",
    });
  }
};

// --------------------------------------------------
// GET SINGLE SUBSCRIPTION
// --------------------------------------------------

export const getSubscriptionById = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;
    const id = req.params.id;

if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid subscription ID.",
  });
}
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const subscription = await Subscription.findById(id)
      .populate("user", "name email role");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    const subscriptionUserId = (
      subscription.user as any
    )?._id?.toString() || subscription.user.toString();

    // Users can only access their own subscription
    if (
      req.user?.role !== "admin" &&
      subscriptionUserId !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this subscription.",
      });
    }

    // Process expiry for the owner
    if (subscriptionUserId === userId) {
      await handleSubscriptionExpiry(userId);
    }

    return res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscription.",
      error: error.message || error,
    });
  }
};

// --------------------------------------------------
// UPDATE SUBSCRIPTION
// Plan/status/price changes are handled by payment flow.
// --------------------------------------------------

export const updateSubscription = async (
  req: Request,
  res: Response
) => {
  return res.status(405).json({
    success: false,
    message:
      "Subscriptions cannot be manually updated. Plan changes must go through the payment process.",
  });
};

// --------------------------------------------------
// DELETE SUBSCRIPTION
// Keep subscription history; do not delete records.
// --------------------------------------------------

export const deleteSubscription = async (
  req: Request,
  res: Response
) => {
  return res.status(405).json({
    success: false,
    message:
      "Subscription records cannot be deleted because payment and subscription history must be preserved.",
  });
};
