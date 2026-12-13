import express from "express";
import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from "../controllers/ProfileController";
import { protect } from "../middleware/AuthMiddleware";

const router = express.Router();

router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateMyProfile);
router.put("/change-password", protect, changeMyPassword);

export default router;