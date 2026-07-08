import express from 'express';
import { createSocialCard, getMediaCenter, uploadMedia } from '../controllers/mediaController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getMediaCenter);
router.post('/', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager', 'Referee'), uploadMedia);
router.post('/social-card', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager'), createSocialCard);

export default router;
