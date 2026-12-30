import { Router } from 'express';
import {
  getProducts, getProductsByIds, getProductBySlug, getProductById, getFilterMeta,
} from '../controllers/productController.js';

const router = Router();

router.get('/', getProducts);
router.get('/filter-meta', getFilterMeta);
router.get('/by-ids', getProductsByIds);
router.get('/:slug', getProductBySlug);
router.get('/id/:id', getProductById);

export default router;
