
import mongoose, { Schema, model, Document } from 'mongoose';

export interface ITransaction extends Document {
  userId: mongoose.Types.ObjectId;
  subscriptionId: mongoose.Types.ObjectId;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  paymentGateway: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  date: Date;
}

const transactionSchema = new Schema<ITransaction>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  subscriptionId: {
    type: Schema.Types.ObjectId,
    ref: 'Subscription',
    required: true
  },

  amount: {
    type: Number,
    required: true
  },

  currency: {
    type: String,
    default: 'INR'
  },

  status: {
    type: String,
    enum: ['paid', 'pending', 'failed'],
    default: 'pending'
  },

  paymentGateway: {
    type: String,
    default: 'razorpay'
  },

  razorpayOrderId: {
    type: String,
    required: true,
    unique: true
  },

  razorpayPaymentId: {
    type: String,
    default: null
  },

  date: {
    type: Date,
    default: Date.now
  }
});

const Transaction = model<ITransaction>(
  'Transaction',
  transactionSchema
);

export default Transaction;
