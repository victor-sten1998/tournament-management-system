import express from 'express';
import {
  getControlTowerOverview,
  moderateAnnouncement,
  suspendTournament,
} from '../controllers/controlTowerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/overview', protect, authorize('Super Admin', 'Admin'), getControlTowerOverview);
router.put('/tournaments/:id/suspend', protect, authorize('Super Admin', 'Admin'), suspendTournament);
router.put('/announcements/:id/moderate', protect, authorize('Super Admin', 'Admin'), moderateAnnouncement);

export default router;
