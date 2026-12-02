
import mongoose, { Schema } from 'mongoose';

interface Subs {
  user: mongoose.Types.ObjectId;
  plan: 'free' | 'pro' | 'enterprise';
  billing_cycle: 'monthly' | 'yearly' | null;
  price: number;
  status: 'pending' | 'active' | 'expired' | 'cancelled' | 'past_due';
  startDate: Date;
  endDate: Date | null;
}

export const SubscriptionSchema = new Schema<Subs>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  plan: {
    type: String,
    enum: ['free', 'pro', 'enterprise'],
    default: 'free',
    required: true,
  },

  billing_cycle: {
    type: String,
    enum: ['monthly', 'yearly'],
    default: null,
    required: function (this: Subs) {
      return this.plan !== 'free';
    },
  },

  price: {
    type: Number,
    required: true,
    min: 0,
  },

  status: {
    type: String,
    enum: ['pending', 'active', 'expired', 'cancelled', 'past_due'],
    default: 'pending',
    required: true,
  },

  startDate: {
    type: Date,
    required: true,
  },

  endDate: {
    type: Date,
    default: null,
    required: function (this: Subs) {
      return this.plan !== 'free';
    },
  },
});

const Subscription = mongoose.model<Subs>(
  'Subscription',
  SubscriptionSchema
);

export default Subscription;
