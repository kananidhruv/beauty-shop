import { Router } from 'express';
import {
  getProfile, updateProfile, addAddress, updateAddress, deleteAddress, getMyOrders,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validate, addressValidators, mongoIdParam } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.post('/addresses', addressValidators, validate, addAddress);
router.patch('/addresses/:id', mongoIdParam, validate, addressValidators, updateAddress);
router.delete('/addresses/:id', mongoIdParam, validate, deleteAddress);
router.get('/orders', getMyOrders);

export default router;
