import { Router } from 'express';
import {
  getPaymentConfig, createRazorpayOrder, verifyRazorpayPayment,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/config', getPaymentConfig);
router.use(protect);
router.post('/razorpay/create', createRazorpayOrder);
router.post('/razorpay/verify', verifyRazorpayPayment);

export default router;
