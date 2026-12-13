
import { Router } from "express";

import {
  logUsage,
  getMyUsageStats,
  getAdminUsageStats,
} from "../controllers/UsageController";

import { protect, adminOnly } from "../middleware/AuthMiddleware";

const router = Router();

// Authenticated user usage tracking
router.post("/log", protect, logUsage);

// Logged-in user's own usage
router.get("/me", protect, getMyUsageStats);

// Admin-only usage analytics
router.get("/admin", protect, adminOnly, getAdminUsageStats);

export default router;
