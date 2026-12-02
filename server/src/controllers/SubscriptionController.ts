import { Request, Response } from "express";
import Subscription from "../models/Subscription";
import mongoose, {Types} from 'mongoose'

// Create Subscription
export const createSubscription = async (req: Request, res: Response) => {
  try {
    const { user, plan, billing_cycle, price, status, startDate, endDate } = req.body;

    // validate the user
      if (!Types.ObjectId.isValid(user)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid User'
          });
        }
    
    // Validate paid plan fields
    if (plan !== "free" && !billing_cycle) {
      return res.status(400).json({
        success: false,
        message: "Billing cycle is required for paid plans.",
      });
    }

    // Set price according to plan and billing cycle
    let calculatedPrice = 0;

    if (plan === "pro") {
      if (billing_cycle === "monthly") {
        calculatedPrice = 499;
      } else if (billing_cycle === "yearly") {
        calculatedPrice = 4999;
      }
    } else if (plan === "enterprise") {
      if (billing_cycle === "monthly") {
        calculatedPrice = 699;
      } else if (billing_cycle === "yearly") {
        calculatedPrice = 6999;
      }
    } else if (plan !== "free") {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan.",
      });
    }

    const start = startDate ? new Date(startDate) : new Date();
    let calculatedEndDate: Date | undefined = undefined;

    if (plan !== "free") {
      calculatedEndDate = new Date(start);

      if (billing_cycle === "monthly") {
        calculatedEndDate.setMonth(calculatedEndDate.getMonth() + 1);
      } else if (billing_cycle === "yearly") {
        calculatedEndDate.setFullYear(calculatedEndDate.getFullYear() + 1);
      }
    }

    const subscription = await Subscription.create({
      user,
      plan,
      billing_cycle: plan === "free" ? null : billing_cycle,
      price: calculatedPrice,
      status: status || "active",
      startDate: start,
      endDate: plan === "free" ? null : calculatedEndDate
    });

    return res.status(201).json({
      success: true,
      message: "Subscription created successfully",
      data: subscription,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Failed to create subscription",
      error: error.message || error,
    });
  }
};

// Get All Subscriptions
export const getSubscriptions = async (
  req: Request,
  res: Response
) => {
  try {
    const subscriptions = await Subscription.find()
      .populate("user");

    return res.status(200).json({
      success: true,
      data: subscriptions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscriptions",
      error,
    });
  }
};

// Get Single Subscription
export const getSubscriptionById = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const subscription = await Subscription.findById(id)
      .populate("user");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscription",
      error,
    });
  }
};

// Update Subscription

// Update Subscription

export const updateSubscription = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { plan, billing_cycle, startDate, status } = req.body;

    const existingSubscription = await Subscription.findById(id);

    if (!existingSubscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    const updateData: any = { ...req.body };

    // Use new plan or existing plan
    const planToUse = plan || existingSubscription.plan;

    // Use new billing cycle or existing billing cycle
    const cycleToUse =
      billing_cycle || existingSubscription.billing_cycle;

    // FREE PLAN
    if (planToUse === "free") {
      updateData.plan = "free";
      updateData.billing_cycle = null;
      updateData.price = 0;
      updateData.endDate = null;

      if (startDate) {
        updateData.startDate = new Date(startDate);
      }
    }

    // PAID PLANS
    else if (
      planToUse === "pro" ||
      planToUse === "enterprise"
    ) {
      if (
        cycleToUse !== "monthly" &&
        cycleToUse !== "yearly"
      ) {
        return res.status(400).json({
          success: false,
          message: "Billing cycle must be monthly or yearly.",
        });
      }

      // Calculate price
      let calculatedPrice = 0;

      if (planToUse === "pro") {
        calculatedPrice =
          cycleToUse === "monthly" ? 499 : 4999;
      } else if (planToUse === "enterprise") {
        calculatedPrice =
          cycleToUse === "monthly" ? 699 : 6999;
      }

      // Calculate dates
      const start = startDate
        ? new Date(startDate)
        : existingSubscription.startDate || new Date();

      if (isNaN(start.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid start date.",
        });
      }

      const end = new Date(start);

      if (cycleToUse === "monthly") {
        end.setMonth(end.getMonth() + 1);
      } else {
        end.setFullYear(end.getFullYear() + 1);
      }

      updateData.plan = planToUse;
      updateData.billing_cycle = cycleToUse;
      updateData.price = calculatedPrice;
      updateData.startDate = start;
      updateData.endDate = end;
    }

    // INVALID PLAN
    else {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan.",
      });
    }

    // Update database
    const updatedSubscription =
      await Subscription.findByIdAndUpdate(
        id,
        { $set: updateData },
        {
          new: true,
          runValidators: true,
        }
      );

    return res.status(200).json({
      success: true,
      message: "Subscription updated successfully",
      data: updatedSubscription,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Failed to update subscription",
      error: error.message || error,
    });
  }
};


// Delete Subscription
export const deleteSubscription = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const subscription = await Subscription.findByIdAndDelete(id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete subscription",
      error,
    });
  }
};

