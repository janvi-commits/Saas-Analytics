import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import Transaction from '../models/Transaction';
import User from '../models/User'
import Subscription from '../models/Subscription'
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import crypto from 'crypto';

export const getTransactionHistory = async (req: Request, res: Response) => {
  try {
    // 1. Validate requested user ID
    const requestedUserId = req.params.userId as string;

    if (!mongoose.isValidObjectId(requestedUserId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
    }

    // 2. Check authentication
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // 3. User can access only their own history.
    // Admin can access any user's history.
    if (
      req.user.role !== 'admin' &&
      req.user.userId !== requestedUserId
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this transaction history',
      });
    }

    // 4. Pagination
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const userId = new mongoose.Types.ObjectId(requestedUserId);

    // 5. Fetch transactions and total count
    const [transactions, total] = await Promise.all([
      Transaction.find({ userId })
        .populate('subscriptionId', 'plan billing_cycle status')
        .sort({ date: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Transaction.countDocuments({ userId }),
    ]);

    // 6. Response
    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalTransactions: total,
      data: transactions,
    });

  } catch (error: any) {
    console.error('Get Transaction History Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction history',
    });
  }
};

dotenv.config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID as string,
  key_secret: process.env.RAZORPAY_KEY_SECRET as string,
});
                              
export const createRazorpayOrder = async (req: Request, res: Response) => {
  try {
    const {subscriptionId, userId } = req.body;

    // 1. Required fields validate karo
    if (!userId || !subscriptionId) {
      return res.status(400).json({
        success: false,
        message: 'userId and subscriptionId are required',
      });
    }

    // 2. MongoDB ObjectId validate karo
    if (
      !mongoose.isValidObjectId(userId) ||
      !mongoose.isValidObjectId(subscriptionId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid userId or subscriptionId',
      });
    }

    // 3. User database mein exist karta hai?
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // 4. Subscription exist karti hai?
    const subscription = await Subscription.findById(
      subscriptionId
    );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    // Check subscription ownership
    if (subscription.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'This subscription does not belong to this user'
      });
    }

    // Only pending subscription can be purchased
    if(subscription.status == "pending"){
      return res.status(403).json({
        success : false, 
        message : "Thus subscription does not belong to this user"
      })
    }

   const amount = subscription.price;
   if(!Number.isFinite(amount) || amount <= 0){
    return res.status(400).json({
      success : false,
      message : "Invalid Subscription amount"

    })  
   }

    // Convert rupees into paise
    const amountInPaise = Math.round(amount * 100);

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    });

    // 2. Save initial transaction record as 'pending'
    const transaction = await Transaction.create({
      userId,
      subscriptionId,
      amount,
      currency: 'INR',
      status: 'pending',
      paymentGateway: 'razorpay',
      razorpayOrderId: order.id, // Storing order ID initially
    });

    res.status(201).json({
      success: true,
      message: 'Razorpay order created successfully',
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
       key: process.env.RAZORPAY_KEY_ID,
      transactionId: transaction._id,
    });
  } catch (error: any) {
  console.error("Razorpay Order Error:", error);

  return res.status(500).json({
    success: false,
    message: error.message,
  });
}
};

// 3. VERIFY RAZORPAY PAYMENT

export const verifyRazorpayPayment = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    // Validate fields
    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment details are required'
      });
    }

    // Find transaction
    const transaction = await Transaction.findOne({
      razorpayOrderId: razorpay_order_id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Verify Razorpay signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac(
        'sha256',
        process.env.RAZORPAY_KEY_SECRET as string
      )
      .update(body)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const receivedBuffer = Buffer.from(razorpay_signature, 'hex');

    const isAuthentic =
      /^[a-f0-9]{64}$/i.test(razorpay_signature) &&
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      });
    }

    // Check whether payment was already processed
    if (transaction.status === 'paid') {
      if (transaction.razorpayPaymentId !== razorpay_payment_id) {
        return res.status(409).json({
          success: false,
          message: 'Payment already completed with another payment ID'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Payment already verified'
      });
    }

    // Fetch actual payment details from Razorpay
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    // Verify order ID
    if (payment.order_id !== razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: 'Payment order ID mismatch'
      });
    }

    // Verify payment status
    if (payment.status !== 'captured') {
      return res.status(400).json({
        success: false,
        message: 'Payment is not captured yet'
      });
    }

    // Verify amount and currency
    if (
      payment.amount !== Math.round(transaction.amount * 100) ||
      payment.currency !== transaction.currency
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount or currency mismatch'
      });
    }

    // Find subscription
    const subscription = await Subscription.findById(
      transaction.subscriptionId
    );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    // Verify subscription ownership
    if (!subscription.user.equals(transaction.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Subscription ownership mismatch'
      });
    }

    // Calculate subscription expiry date
    const startDate = new Date();
    const endDate = new Date(startDate);

    if (subscription.billing_cycle === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    // Atomic updates using MongoDB transaction
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {

        // Update only if transaction is still pending
        const updatedTransaction =
          await Transaction.findOneAndUpdate(
            {
              _id: transaction._id,
              status: 'pending'
            },
            {
              $set: {
                razorpayPaymentId: razorpay_payment_id,
                status: 'paid'
              }
            },
            {
              new: true,
              session
            }
          );

        if (!updatedTransaction) {
          throw new Error('Transaction already processed');
        }

        // Activate subscription
        const updatedSubscription =
          await Subscription.findOneAndUpdate(
            {
              _id: subscription._id,
              user: transaction.userId,
              status: 'pending'
            },
            {
              $set: {
                status: 'active',
                startDate,
                endDate
              }
            },
            {
              new: true,
              session
            }
          );

        if (!updatedSubscription) {
          throw new Error('Subscription could not be activated');
        }

      });

    } finally {
      await session.endSession();
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified and subscription activated successfully'
    });

  } catch (error: any) {
    console.error('Payment Verification Error:', error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getRecentTransactions = async (
  req: Request,
  res: Response
) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

    const [transactions, totalTransactions] = await Promise.all([
      Transaction.find()
        .populate('userId', 'name email')
        .populate('subscriptionId', 'plan billing_cycle')
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Transaction.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: transactions,
      pagination: {
        totalTransactions,
        totalPages: Math.ceil(totalTransactions / limit),
        currentPage: page,
        limit,
        hasNextPage: page * limit < totalTransactions,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error('Get recent transactions error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
    });
  }
};
