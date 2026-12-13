
import { Router } from "express";

import {
  createSubscription,
  getSubscriptions,
  getMySubscription,
  getSubscriptionById,
  updateSubscription,
  deleteSubscription,
} from "../controllers/SubscriptionController";

import { protect } from "../middleware/AuthMiddleware";

const router = Router();

// Logged-in user creates their own subscription
router.post("/create", protect, createSubscription);

// Existing routes — protect these as well.
// Add admin/ownership checks according to their purpose.
router.get("/", protect, getSubscriptions);
router.get("/my", protect, getMySubscription);
router.get("/:id", protect, getSubscriptionById);
router.put("/upgrade-degrade/:id", protect, updateSubscription);
router.delete("/cancel/:id", protect, deleteSubscription);

export default router;
