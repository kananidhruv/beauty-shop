import { Router } from 'express';
import { getWishlist, toggleWishlist, removeFromWishlist } from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';
import { mongoIdParam, validate } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.get('/', getWishlist);
router.post('/toggle', toggleWishlist);
router.delete('/:productId', mongoIdParam, validate, removeFromWishlist);

export default router;
