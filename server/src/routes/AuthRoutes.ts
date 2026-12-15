
import express from 'express';
import {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  
} from '../controllers/AuthController';

import { protect, adminOnly } from '../middleware/AuthMiddleware';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
// Any logged-in user can access
router.get('/test-protected', protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authentication successful',
    user: req.user,
  });
});

// Only admin can access
router.get('/test-admin', protect, adminOnly, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin access granted',
    user: req.user,
  });
});

router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
