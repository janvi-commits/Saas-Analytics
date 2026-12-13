
import express from "express";
import { globalSearch } from "../controllers/SearchController";
import { protect } from "../middleware/AuthMiddleware";

const router = express.Router();

router.get("/", protect, globalSearch);

export default router;
