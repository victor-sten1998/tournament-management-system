import express from 'express';
import {
  createTicket,
  getMyTickets,
  checkInTicket,
  getTicketAnalytics,
} from '../controllers/ticketController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createTicket);
router.get('/my', protect, getMyTickets);
router.post('/check-in', protect, authorize('Super Admin', 'Organizer', 'Referee'), checkInTicket);
router.get('/analytics', protect, authorize('Super Admin', 'Organizer'), getTicketAnalytics);

export default router;
