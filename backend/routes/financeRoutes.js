import express from 'express';
import {
  addExpense,
  addPrizePayout,
  addSponsorship,
  createEntryPayment,
  getFinanceDashboard,
} from '../controllers/financeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/payments', protect, createEntryPayment);
router.post('/sponsorships', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), addSponsorship);
router.post('/expenses', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), addExpense);
router.post('/payouts', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), addPrizePayout);
router.get('/dashboard', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), getFinanceDashboard);

export default router;
