import { Router } from 'express';
import {
  createOrder, getMyOrders, getOrderById, getOrderByNumber,
  trackOrder, cancelOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import { mongoIdParam, validate } from '../middleware/validate.js';

const router = Router();

router.post('/track', trackOrder);
router.use(protect);

router.post('/', createOrder);
router.get('/', getMyOrders);
router.get('/number/:orderNumber', getOrderByNumber);
router.post('/:id/cancel', mongoIdParam, validate, cancelOrder);
router.get('/:id', mongoIdParam, validate, getOrderById);

export default router;
