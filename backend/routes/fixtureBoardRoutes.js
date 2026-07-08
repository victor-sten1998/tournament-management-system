import express from 'express';
import {
  assignReferee,
  bulkGenerateFixtures,
  dragRescheduleFixture,
  getFixtureBoard,
  setRainDelay,
} from '../controllers/fixtureBoardController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:tournamentId', protect, getFixtureBoard);
router.put('/match/:matchId/reschedule', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager', 'Referee'), dragRescheduleFixture);
router.put('/match/:matchId/referee', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), assignReferee);
router.post('/:tournamentId/bulk', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), bulkGenerateFixtures);
router.put('/match/:matchId/rain-delay', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager', 'Referee'), setRainDelay);

export default router;
