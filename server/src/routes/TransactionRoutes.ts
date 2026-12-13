
import { Router } from "express";

import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  getTransactionHistory,
  getRecentTransactions,
} from "../controllers/TransactionController";

import {
  protect,
  adminOnly,
} from "../middleware/AuthMiddleware";

const router = Router();

// User routes
router.post("/create-order", protect, createRazorpayOrder);
router.post("/verify-payment", protect, verifyRazorpayPayment);
router.get("/history/:userId", protect, getTransactionHistory);

// Admin route
router.get("/recent", protect, adminOnly, getRecentTransactions);

export default router;
