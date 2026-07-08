import express from 'express';
import {
  getAllTeams,
  getTeamsByTournament,
  getMyTeams,
  getTeamById,
  createTeam,
  joinTournament,
  updateTeam,
  approveTeam,
  rejectTeam,
  deleteTeam,
} from '../controllers/teamController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getAllTeams);
router.get('/tournament/:tournamentId', getTeamsByTournament);
router.get('/my', protect, getMyTeams);
router.post('/', protect, authorize('Admin', 'Tournament Manager', 'Team Manager'), createTeam);
router.post('/join', protect, joinTournament);
router.get('/:id', getTeamById);
router.put('/:id', protect, updateTeam);
router.put('/:id/approve', protect, authorize('Admin', 'Tournament Manager'), approveTeam);
router.put('/:id/reject', protect, authorize('Admin', 'Tournament Manager'), rejectTeam);
router.delete('/:id', protect, deleteTeam);

export default router;
