import express from 'express';
import { body } from 'express-validator';
import {
  authUser,
  registerUser,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword,
  changePassword,
  completeProfile,
  getSessions,
  revokeSession,
  logoutCurrentSession,
  logoutAllSessions,
  getAllUsers,
  updateUserRole,
  banUser,
  deleteUser,
  requestManagerRole,
  approveManagerRequest,
} from '../controllers/authController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public
router.post('/login', [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
], authUser);

router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], registerUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', [
  body('token').notEmpty().withMessage('Reset token required'),
  body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], resetPassword);

// Private
router.route('/me')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);
router.put('/complete-profile', protect, completeProfile);
router.put('/change-password', protect, [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], changePassword);
router.get('/sessions', protect, getSessions);
router.delete('/sessions/:sessionId', protect, revokeSession);
router.post('/logout', protect, logoutCurrentSession);
router.post('/logout-all', protect, logoutAllSessions);

router.post('/request-manager', protect, requestManagerRole);

// Admin only
router.get('/users', protect, authorize('Admin'), getAllUsers);
router.put('/users/:id/role', protect, authorize('Admin'), updateUserRole);
router.put('/users/:id/ban', protect, authorize('Admin'), banUser);
router.put('/users/:id/approve-manager', protect, authorize('Admin'), approveManagerRequest);
router.delete('/users/:id', protect, authorize('Admin'), deleteUser);

export default router;
