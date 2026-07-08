import express from 'express';
import {
  getTournamentReport,
  getUserAnalyticsReport,
  getAdvancedAnalytics,
  exportStandingsCsv,
  getAuditLogs,
} from '../controllers/reportsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/tournament/:id')
  .get(protect, authorize('Admin', 'Tournament Manager'), getTournamentReport);

router.route('/users')
  .get(protect, authorize('Admin'), getUserAnalyticsReport);
router.get('/advanced', protect, authorize('Super Admin', 'Admin', 'Organizer'), getAdvancedAnalytics);
router.get('/standings/:id/csv', protect, authorize('Super Admin', 'Admin', 'Organizer', 'Tournament Manager'), exportStandingsCsv);
router.get('/audit-logs', protect, authorize('Super Admin', 'Admin'), getAuditLogs);

export default router;
