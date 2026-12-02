
import express from 'express';

import {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
} from '../controllers/UserController';

import {
  protect,
  adminOnly,
} from '../middleware/AuthMiddleware';

const router = express.Router();

// Admin-only routes
router.post('/create', protect, adminOnly, createUser);

router.get('/', protect, adminOnly, getUsers);

router.get('/:id', protect, adminOnly, getUser);

router.put('/:id', protect, adminOnly, updateUser);

router.delete('/:id', protect, adminOnly, deleteUser);

export default router;
