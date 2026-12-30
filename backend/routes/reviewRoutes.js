import { Router } from 'express';
import {
  getProductReviews, getFeaturedReviews, createOrUpdateReview, deleteReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validate, reviewValidators, mongoIdParam } from '../middleware/validate.js';

const router = Router();

router.get('/featured', getFeaturedReviews);
router.get('/product/:productId', mongoIdParam, validate, getProductReviews);
router.use(protect);
router.post('/', reviewValidators, validate, createOrUpdateReview);
router.delete('/:id', mongoIdParam, validate, deleteReview);

export default router;
