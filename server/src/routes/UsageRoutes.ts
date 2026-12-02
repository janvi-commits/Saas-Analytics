import { Router } from 'express';

import {
  logUsage,
  getUserUsageStats,
} from '../controllers/UsageController';

const router = Router();

router.post('/log-session', logUsage);

router.get('/stats/:userId', getUserUsageStats);

export default router;