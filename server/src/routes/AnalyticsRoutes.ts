import { Router } from 'express';

import {
  getDashboardStats,
  getMonthlyRevenue,
  getMonthlyUserGrowth,
  getRecentTransactions
} from '../controllers/AnalyticsController';

import { protect, adminOnly } from '../middleware/AuthMiddleware';

const router = Router();

// Authentication + Admin authorization
router.use(protect, adminOnly);

router.get('/stats', getDashboardStats);
router.get('/revenue/monthly', getMonthlyRevenue);
router.get('/users/monthly', getMonthlyUserGrowth);
router.get('/transactions/recent', getRecentTransactions);

export default router;