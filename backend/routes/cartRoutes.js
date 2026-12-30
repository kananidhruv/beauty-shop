import { Router } from 'express';
import {
  getCart, addToCart, updateCartItem, removeCartItem, clearCart, applyCoupon, mergeCart,
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { mongoIdParam, validate } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.get('/', getCart);
router.post('/', addToCart);
router.post('/merge', mergeCart);
router.post('/coupon', applyCoupon);
router.patch('/item/:productId', mongoIdParam, validate, updateCartItem);
router.delete('/item/:productId', mongoIdParam, validate, removeCartItem);
router.delete('/', clearCart);

export default router;
