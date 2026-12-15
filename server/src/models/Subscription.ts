
import mongoose, { Schema, Document } from "mongoose";

export type PlanType = "free" | "pro" | "enterprise";

export type BillingCycle = "monthly" | "yearly" | null;

export type SubscriptionStatus =
  | "pending"
  | "active"
  | "expired"
  | "cancelled"
  | "past_due";

export interface ISubscription extends Document {
  user: mongoose.Types.ObjectId;
  plan: PlanType;
  billing_cycle: BillingCycle;
  price: number;
  status: SubscriptionStatus;
  startDate: Date | null;
  endDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    plan: {
      type: String,
      enum: ["free", "pro", "enterprise"],
      required: true,
    },

    billing_cycle: {
      type: String,
      enum: ["monthly", "yearly", null],
      default: null,
      required: false,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "active",
        "expired",
        "cancelled",
        "past_due",
      ],
      default: "pending",
      required: true,
    },

    startDate: {
      type: Date,
      default: null,
    },

    endDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// One active subscription per user
subscriptionSchema.index(
  { user: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "active",
    },
    name: "unique_active_subscription_per_user",
  }
);

// One pending subscription per user
subscriptionSchema.index(
  { user: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "pending",
    },
    name: "unique_pending_subscription_per_user",
  }
);

const Subscription = mongoose.model<ISubscription>(
  "Subscription",
  subscriptionSchema
);

export default Subscription;
