
import express from "express";
import cors from "cors";

import connectDB from "./config/db";

import userRoutes from "./routes/UserRoutes";
import subscriptionRoutes from "./routes/SubscriptionRoutes";
import paymentRoutes from "./routes/TransactionRoutes";
import analyticsRoutes from "./routes/AnalyticsRoutes";
import authRoutes from "./routes/AuthRoutes";
import transactionRoutes from "./routes/TransactionRoutes";
import usageRoutes from "./routes/UsageRoutes";
import profileRoutes from "./routes/ProfileRoutes";
import searchRoutes from "./routes/SearchRoutes";

const app = express();

app.use(cors());
app.use(express.json());

// Ensure MongoDB connection before processing API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection unavailable:", error);

    res.status(503).json({
      success: false,
      message: "Database connection unavailable",
    });
  }
});

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/transaction", transactionRoutes);
app.use("/api/usage", usageRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/search", searchRoutes);

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "SaaS Analytics API is running",
  });
});

export default app;
