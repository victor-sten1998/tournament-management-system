import express from 'express';
import {
  getAnnouncements,
  getChatMessages,
  sendChatMessage,
  createAnnouncement,
} from '../controllers/communicationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/chat', protect, getChatMessages);
router.post('/chat', protect, sendChatMessage);
router.get('/announcements', protect, getAnnouncements);
router.post('/announcements', protect, authorize('Super Admin', 'Organizer'), createAnnouncement);

export default router;
