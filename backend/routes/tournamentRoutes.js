import express from 'express';
import { body } from 'express-validator';
import {
  getTournaments,
  getTournamentById,
  createTournament,
  updateTournament,
  deleteTournament,
  approveTournament,
  generateJoinAssets,
  joinByInvite,
  cloneTournament,
  archiveTournament,
  randomDraw,
  rescheduleMatch,
} from '../controllers/tournamentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getTournaments)
  .post(protect, authorize('Admin', 'Tournament Manager'), [
    body('name').notEmpty().withMessage('Tournament name is required'),
    body('sport').notEmpty().withMessage('Sport is required'),
    body('format').notEmpty().withMessage('Format is required'),
    body('venue').notEmpty().withMessage('Venue is required'),
    body('startDate').isISO8601().withMessage('Valid start date required'),
    body('endDate').isISO8601().withMessage('Valid end date required'),
    body('maxTeams').isInt({ min: 2 }).withMessage('At least 2 teams required'),
  ], createTournament);

router.route('/:id')
  .get(getTournamentById)
  .put(protect, authorize('Admin', 'Tournament Manager'), updateTournament)
  .delete(protect, authorize('Admin'), deleteTournament);

router.put('/:id/approve', protect, authorize('Admin'), approveTournament);
router.post('/:id/join-assets', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), generateJoinAssets);
router.post('/join-invite', protect, joinByInvite);
router.post('/:id/clone', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), cloneTournament);
router.put('/:id/archive', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), archiveTournament);
router.post('/:id/random-draw', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), randomDraw);
router.put('/:id/matches/:matchId/reschedule', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), rescheduleMatch);

export default router;
