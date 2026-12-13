
import { Request, Response } from "express";
import User from "../models/User";
import Subscription from "../models/Subscription";
import Transaction from "../models/Transaction";

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const globalSearch = async (req: Request, res: Response) => {
  try {
    const q = String(req.query.q || "").trim();

    if (q.length < 2) {
      return res.status(200).json({
        success: true,
        results: [],
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const regex = new RegExp(escapeRegex(q), "i");
    const isAdmin = req.user.role === "admin";

    // Find matching users for related subscription/transaction searches.
    let matchingUsers: any[] = [];

    if (isAdmin) {
      matchingUsers = await User.find({
        role: "user",
        $or: [{ name: regex }, { email: regex }],
      })
        .select("_id name email")
        .limit(5)
        .lean();
    } else {
      const ownUser = await User.findOne({
        _id: req.user.userId,
        $or: [{ name: regex }, { email: regex }],
      })
        .select("_id name email")
        .lean();

      if (ownUser) matchingUsers = [ownUser];
    }

    const matchingUserIds = matchingUsers.map((user) => user._id);

    const results: {
      type: string;
      title: string;
      subtitle: string;
      path: string;
    }[] = [];

    // Admin: search users.
    if (isAdmin) {
      matchingUsers.forEach((user) => {
        results.push({
          type: "User",
          title: user.name,
          subtitle: user.email,
          path: "/admin/users",
        });
      });
    }

    // Search subscriptions.
    const subscriptionConditions: any[] = [
      { plan: regex },
      { status: regex },
      { billing_cycle: regex },
    ];

    if (matchingUserIds.length > 0) {
      subscriptionConditions.push({
        user: { $in: matchingUserIds },
      });
    }

    const subscriptionFilter: any = {
      $or: subscriptionConditions,
    };

    if (!isAdmin) {
      subscriptionFilter.user = req.user.userId;
    }

    const subscriptions = await Subscription.find(subscriptionFilter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    subscriptions.forEach((subscription: any) => {
      const customerName =
        subscription.user?.name || "Customer";

      results.push({
        type: "Subscription",
        title: `${subscription.plan} Plan`,
        subtitle: `${customerName} • ${subscription.status}`,
        path: isAdmin
          ? "/admin/subscriptions"
          : "/user/subscription",
      });
    });

    // Search transactions.
    const transactionConditions: any[] = [
      { status: regex },
      { paymentGateway: regex },
      { razorpayOrderId: regex },
      { razorpayPaymentId: regex },
    ];

    const numericQuery = Number(q);

    if (q.trim() !== "" && Number.isFinite(numericQuery)) {
      transactionConditions.push({ amount: numericQuery });
    }

    if (matchingUserIds.length > 0) {
      transactionConditions.push({
        userId: { $in: matchingUserIds },
      });
    }

    const transactionFilter: any = {
      $or: transactionConditions,
    };

    if (!isAdmin) {
      transactionFilter.userId = req.user.userId;
    }

    const transactions = await Transaction.find(transactionFilter)
      .populate("userId", "name email")
      .populate("subscriptionId", "plan")
      .sort({ date: -1 })
      .limit(5)
      .lean();

    transactions.forEach((transaction: any) => {
      const customerName =
        transaction.userId?.name || "Customer";

      results.push({
        type: "Transaction",
        title: `${transaction.currency} ${transaction.amount}`,
        subtitle: `${customerName} • ${transaction.status}`,
        path: isAdmin
          ? "/admin/transaction"
          : "/user/transactions",
      });
    });

    return res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    console.error("Global search error:", error);

    return res.status(500).json({
      success: false,
      message: "Search failed",
    });
  }
};
