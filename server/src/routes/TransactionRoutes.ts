import { Router } from 'express';

import {
  createRazorpayOrder,
  getTransactionHistory,
  getRecentTransactions,
} from '../controllers/TransactionController';
  
import { protect, adminOnly } from '../middleware/AuthMiddleware';

const router = Router();

// User routes
router.post('/create-order', protect, createRazorpayOrder);
router.get('/history/:userId', protect, getTransactionHistory);

// Admin routes
router.get('/recent', protect, adminOnly, getRecentTransactions);

export default router;