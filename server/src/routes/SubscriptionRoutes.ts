import { Router } from "express";

import {
  createSubscription,
  getSubscriptions,
  getSubscriptionById,
  updateSubscription,
  deleteSubscription,
} from "../controllers/SubscriptionController";

const router = Router();

router.post("/create", createSubscription);
router.get("/", getSubscriptions);
router.get("/:id", getSubscriptionById);
router.put("/upgrade-degrade/:id", updateSubscription);
router.delete("/cancel/:id", deleteSubscription);

export default router;
