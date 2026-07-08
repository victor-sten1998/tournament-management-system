import express from 'express';
import {
  getAllPlayers,
  getPlayersByTeam,
  getPlayerById,
  createPlayer,
  updatePlayer,
  deletePlayer,
  getPlayerCareer,
} from '../controllers/playerController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAllPlayers);
router.get('/team/:teamId', getPlayersByTeam);
router.get('/:id/career', getPlayerCareer);
router.get('/:id', getPlayerById);
router.post('/', protect, createPlayer);
router.put('/:id', protect, updatePlayer);
router.delete('/:id', protect, deletePlayer);

export default router;
