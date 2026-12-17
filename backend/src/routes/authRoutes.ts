import { Router } from 'express';
import { register, login, adminLogin, getMe, syncProfile } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Patient & Doctor auth endpoints
router.post('/register', register);
router.post('/login', login);

// Dedicated Admin-only portal authentication
router.post('/admin-login', adminLogin);

// Profile
router.get('/me', authenticateToken, getMe);
router.post('/sync-profile', syncProfile);

export default router;
