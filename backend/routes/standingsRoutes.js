import express from 'express';
import { getStandings, resetStandings, getLeaderboardInsights } from '../controllers/standingsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/:tournamentId', getStandings);
router.get('/:tournamentId/insights', getLeaderboardInsights);
router.delete('/:tournamentId', protect, authorize('Admin'), resetStandings);

export default router;
