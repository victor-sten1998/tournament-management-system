import express from 'express';
import {
  autoProgressWinners,
  generateBracketTree,
  getBracket,
  overrideBracketWinner,
} from '../controllers/bracketController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:tournamentId', getBracket);
router.post('/:tournamentId/generate', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), generateBracketTree);
router.post('/:tournamentId/progress', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), autoProgressWinners);
router.put('/match/:matchId/override', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), overrideBracketWinner);

export default router;
