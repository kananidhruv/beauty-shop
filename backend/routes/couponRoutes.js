import { Router } from 'express';
import { validateCoupon, getPublicCoupons } from '../controllers/couponController.js';

const router = Router();

router.get('/public', getPublicCoupons);
router.post('/validate', validateCoupon);

export default router;
