
import { Request, Response } from "express";
import Razorpay from "razorpay";
import Transaction from "../models/Transaction";
import Subscription from "../models/Subscription";
import mongoose from "mongoose";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (!keyId || !keySecret) {
  throw new Error("Razorpay environment variables are missing.");
}

const razorpay = new Razorpay({
  key_id: keyId,
  key_secret: keySecret,
});

// --------------------------------------------------
// HELPER: Calculate subscription expiry
// --------------------------------------------------

const calculateEndDate = (
  startDate: Date,
  billingCycle: "monthly" | "yearly"
) => {
  const endDate = new Date(startDate);

  if (billingCycle === "monthly") {
    endDate.setMonth(endDate.getMonth() + 1);
  } else {
    endDate.setFullYear(endDate.getFullYear() + 1);
  }

  return endDate;
};

// --------------------------------------------------
// GET USER TRANSACTION HISTORY
// --------------------------------------------------

export const getTransactionHistory = async (
  req: Request,
  res: Response
) => {
  try {
    const requestedUserId = req.params.userId;

    if (typeof requestedUserId !== "string" ||
        !mongoose.isValidObjectId(requestedUserId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      req.user.role !== "admin" &&
      req.user.userId !== requestedUserId
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this history.",
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const userId = new mongoose.Types.ObjectId(requestedUserId);

    const [transactions, total] = await Promise.all([
      Transaction.find({ userId })
        .populate("subscriptionId", "plan billing_cycle status")
        .sort({ date: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Transaction.countDocuments({ userId }),
    ]);

    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalTransactions: total,
      data: transactions,
    });
  } catch (error: any) {
    console.error("Get Transaction History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch transaction history.",
    });
  }
};

// --------------------------------------------------
// CREATE RAZORPAY ORDER
// --------------------------------------------------

export const createRazorpayOrder = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;
    const { subscriptionId } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      typeof subscriptionId !== "string" ||
      !mongoose.isValidObjectId(subscriptionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid subscription ID is required.",
      });
    }

    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      user: userId,
      status: "pending",
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Pending subscription not found.",
      });
    }

    if (subscription.plan === "free") {
      return res.status(400).json({
        success: false,
        message: "Free plan does not require payment.",
      });
    }

    if (
      !subscription.billing_cycle ||
      !["monthly", "yearly"].includes(subscription.billing_cycle)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid billing cycle.",
      });
    }

    if (
      !Number.isFinite(subscription.price) ||
      subscription.price <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription amount.",
      });
    }

    // Prevent another unpaid order for the same subscription
    const existingTransaction = await Transaction.findOne({
      subscriptionId: subscription._id,
      userId,
      status: "pending",
    });

    if (existingTransaction) {
      return res.status(200).json({
        success: true,
        message: "A pending payment order already exists.",
        razorpayOrderId: existingTransaction.razorpayOrderId,
        amount: Math.round(existingTransaction.amount * 100),
        currency: existingTransaction.currency,
        key: keyId,
        transactionId: existingTransaction._id,
      });
    }

    const amount = subscription.price;
    const amountInPaise = Math.round(amount * 100);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `sub_${subscription._id}_${Date.now()}`,
    });

    const transaction = await Transaction.create({
      userId,
      subscriptionId: subscription._id,
      amount,
      currency: "INR",
      status: "pending",
      paymentGateway: "razorpay",
      razorpayOrderId: order.id,
    });

    return res.status(201).json({
      success: true,
      message: "Razorpay order created successfully.",
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: keyId,
      transactionId: transaction._id,
    });
  } catch (error: any) {
    console.error("Razorpay Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create Razorpay order.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// VERIFY RAZORPAY PAYMENT
// --------------------------------------------------

export const verifyRazorpayPayment = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid payment details are required.",
      });
    }

    const transaction = await Transaction.findOne({
      razorpayOrderId: razorpay_order_id,
      userId,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found.",
      });
    }

    // Verify signature
    const body =
      razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(body)
      .digest("hex");

    if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    // Already paid: idempotent response
    if (transaction.status === "paid") {
      if (transaction.razorpayPaymentId !== razorpay_payment_id) {
        return res.status(409).json({
          success: false,
          message: "This order was paid using another payment ID.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
      });
    }

    if (transaction.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This transaction cannot be verified.",
      });
    }

    // Fetch payment directly from Razorpay
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (payment.order_id !== razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Payment order ID mismatch.",
      });
    }

    if (payment.status !== "captured") {
      return res.status(400).json({
        success: false,
        message: "Payment has not been captured.",
      });
    }

    if (
      payment.amount !== Math.round(transaction.amount * 100) ||
      payment.currency !== transaction.currency
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount or currency mismatch.",
      });
    }

    const subscription = await Subscription.findOne({
      _id: transaction.subscriptionId,
      user: userId,
      status: "pending",
    });

    if (!subscription) {
      return res.status(409).json({
        success: false,
        message: "Pending subscription not found.",
      });
    }

    if (
      subscription.plan === "free" ||
      !subscription.billing_cycle
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid paid subscription.",
      });
    }

    const startDate = new Date();
const endDate = new Date(startDate);

if (subscription.billing_cycle === "monthly") {
  endDate.setMonth(endDate.getMonth() + 1);
} else if (subscription.billing_cycle === "yearly") {
  endDate.setFullYear(endDate.getFullYear() + 1);
} else {
  throw new Error("Invalid billing cycle.");
}

    // Atomic database updates
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Get any existing active subscription
        const activeSubscription = await Subscription.findOne({
          user: userId,
          status: "active",
        }).session(session);

        // A non-expired paid subscription must never be replaced
        if (
          activeSubscription &&
          activeSubscription.plan !== "free" &&
          activeSubscription.endDate &&
          activeSubscription.endDate > startDate
        ) {
          throw new Error(
            "Your current paid subscription is still active."
          );
        }

        // Expire old paid plan if its validity has ended
        if (
          activeSubscription &&
          activeSubscription.plan !== "free"
        ) {
          activeSubscription.status = "expired";
          await activeSubscription.save({ session });
        }

        // Cancel old Free plan, if present
        else if (
          activeSubscription &&
          activeSubscription.plan === "free"
        ) {
          activeSubscription.status = "cancelled";
          await activeSubscription.save({ session });
        }

        // Mark transaction paid
        const updatedTransaction =
          await Transaction.findOneAndUpdate(
            {
              _id: transaction._id,
              status: "pending",
            },
            {
              $set: {
                status: "paid",
                razorpayPaymentId: razorpay_payment_id,
              },
            },
            {
              new: true,
              session,
            }
          );

        if (!updatedTransaction) {
          throw new Error("Transaction has already been processed.");
        }

        // Activate new paid subscription
        const updatedSubscription =
          await Subscription.findOneAndUpdate(
            {
              _id: subscription._id,
              user: userId,
              status: "pending",
            },
            {
              $set: {
                status: "active",
                startDate,
                endDate,
              },
            },
            {
              new: true,
              session,
              runValidators: true,
            }
          );

        if (!updatedSubscription) {
          throw new Error("Subscription could not be activated.");
        }
      });
    } finally {
      await session.endSession();
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and subscription activated successfully.",
      data: {
        plan: subscription.plan,
        startDate,
        endDate,
      },
    });
  } catch (error: any) {
    console.error("Payment Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Payment verification failed.",
    });
  }
};

// --------------------------------------------------
// GET RECENT TRANSACTIONS (ADMIN)
// --------------------------------------------------

export const getRecentTransactions = async (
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

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    // Fetch transactions and summary counts
    const [
      transactions,
      totalTransactions,
      pendingTransactions,
      successfulTransactions,
    ] = await Promise.all([
      Transaction.find()
        .populate("userId", "name email")
        .populate("subscriptionId", "plan billing_cycle status")
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Transaction.countDocuments(),

      Transaction.countDocuments({
        status: "pending",
      }),

      Transaction.countDocuments({
        status: "paid",
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: transactions,

      // Summary Cards
      summary: {
        totalTransactions,
        pendingTransactions,
        successfulTransactions,
      },

      // Pagination
      pagination: {
        totalTransactions,
        totalPages: Math.ceil(totalTransactions / limit),
        currentPage: page,
        limit,
        hasNextPage: page * limit < totalTransactions,
        hasPrevPage: page > 1,
      },
    });

  } catch (error: any) {
    console.error("Get recent transactions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch transactions.",
    });
  }
};


