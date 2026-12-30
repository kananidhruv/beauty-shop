import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  register, login, logout, me, changePassword, forgotPassword, resetPassword,
  googleAuth, googleConfig, googleOAuthStart, googleOAuthCallback,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate, authValidators } from '../middleware/validate.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes' },
});

router.post('/register', authLimiter, authValidators.register, validate, register);
router.post('/login', authLimiter, authValidators.login, validate, login);
router.get('/google/config', googleConfig);
router.get('/google/start', authLimiter, googleOAuthStart);
router.get('/google/callback', authLimiter, googleOAuthCallback);
router.post('/google', authLimiter, googleAuth);
router.post('/logout', logout);
router.get('/me', protect, me);
router.post('/change-password', protect, changePassword);
router.post('/forgot-password', authLimiter, authValidators.forgotPassword, validate, forgotPassword);
router.post('/reset-password/:token?', authLimiter, authValidators.resetPassword, validate, resetPassword);

export default router;
