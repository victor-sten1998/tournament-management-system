import express from 'express';
import {
  getAllMatches,
  getMatchesByTournament,
  getMatchById,
  createMatch,
  updateMatchScore,
  controlMatch,
  addMatchEvent,
  addMatchMedia,
  generateFixtures,
  deleteMatch,
} from '../controllers/matchController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAllMatches);
router.get('/tournament/:tournamentId', getMatchesByTournament);
router.post('/tournament/:tournamentId/generate', protect, authorize('Admin', 'Tournament Manager'), generateFixtures);
router.get('/:id', getMatchById);
router.post('/', protect, authorize('Admin', 'Tournament Manager'), createMatch);
router.put('/:id/score', protect, authorize('Admin', 'Tournament Manager'), updateMatchScore);
router.put('/:id/control', protect, authorize('Admin', 'Tournament Manager'), controlMatch);
router.post('/:id/events', protect, authorize('Admin', 'Tournament Manager'), addMatchEvent);
router.post('/:id/media', protect, authorize('Admin', 'Tournament Manager', 'Referee', 'Organizer', 'Super Admin'), addMatchMedia);
router.delete('/:id', protect, authorize('Admin', 'Tournament Manager'), deleteMatch);

export default router;
