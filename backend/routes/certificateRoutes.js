import express from 'express';
import { getMyCertificates, issueCertificate, verifyCertificate } from '../controllers/certificateController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('Super Admin', 'Organizer', 'Admin', 'Tournament Manager', 'Referee'), issueCertificate);
router.get('/my', protect, getMyCertificates);
router.get('/verify/:code', verifyCertificate);

export default router;
