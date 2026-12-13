
import mongoose, { Schema, model } from "mongoose";

interface IUsage {
  userId: mongoose.Types.ObjectId;
  subscriptionId: mongoose.Types.ObjectId;
  sessions: number;
  featureUsage: Map<string, number>;
  date: Date;
}

const usageSchema = new Schema<IUsage>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
    },

    sessions: {
      type: Number,
      default: 0,
      min: 0,
    },

    featureUsage: {
      type: Map,
      of: Number,
      default: {},
    },

    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// One daily usage record per user per subscription
usageSchema.index(
  { userId: 1, subscriptionId: 1, date: 1 },
  { unique: true }
);

export const Usage = model<IUsage>("Usage", usageSchema);
