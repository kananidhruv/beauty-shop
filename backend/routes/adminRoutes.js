import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate, productValidators, categoryValidators, couponValidators, mongoIdParam } from '../middleware/validate.js';
import { getDashboard } from '../controllers/adminController.js';
import {
  getAdminProducts, createProduct, updateProduct, deleteProduct,
} from '../controllers/productController.js';
import {
  getCategories, createCategory, updateCategory, deleteCategory,
} from '../controllers/categoryController.js';
import {
  getAllOrders, getOrderById, adminUpdateOrderStatus, adminUpdatePaymentStatus, cancelOrder,
} from '../controllers/orderController.js';
import {
  listCustomers, updateCustomer, deleteCustomer,
} from '../controllers/userController.js';
import {
  getCoupons, createCoupon, updateCoupon, deleteCoupon,
} from '../controllers/couponController.js';
import {
  getAdminBanners, createBanner, updateBanner, deleteBanner,
} from '../controllers/bannerController.js';
import {
  getAllReviews, updateReviewApproval, deleteReview,
} from '../controllers/reviewController.js';
import { getSubscribers } from '../controllers/newsletterController.js';
import { uploadImages } from '../controllers/uploadController.js';
import upload from '../utils/upload.js';

const router = Router();
router.use(protect, authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboard);
router.get('/subscribers', getSubscribers);

// Products
router.get('/products', getAdminProducts);
router.post('/products', productValidators, validate, createProduct);
router.put('/products/:id', mongoIdParam, validate, updateProduct);
router.delete('/products/:id', mongoIdParam, validate, deleteProduct);

// Categories
router.get('/categories', getCategories);
router.post('/categories', categoryValidators, validate, createCategory);
router.put('/categories/:id', mongoIdParam, validate, categoryValidators, updateCategory);
router.delete('/categories/:id', mongoIdParam, validate, deleteCategory);

// Orders
router.get('/orders', getAllOrders);
router.get('/orders/:id', mongoIdParam, validate, getOrderById);
router.patch('/orders/:id/status', mongoIdParam, validate, adminUpdateOrderStatus);
router.patch('/orders/:id/payment', mongoIdParam, validate, adminUpdatePaymentStatus);
router.post('/orders/:id/cancel', mongoIdParam, validate, cancelOrder);

// Customers
router.get('/customers', listCustomers);
router.put('/customers/:id', mongoIdParam, validate, updateCustomer);
router.delete('/customers/:id', mongoIdParam, validate, deleteCustomer);

// Coupons
router.get('/coupons', getCoupons);
router.post('/coupons', couponValidators, validate, createCoupon);
router.put('/coupons/:id', mongoIdParam, validate, updateCoupon);
router.delete('/coupons/:id', mongoIdParam, validate, deleteCoupon);

// Banners
router.get('/banners', getAdminBanners);
router.post('/banners', createBanner);
router.put('/banners/:id', mongoIdParam, validate, updateBanner);
router.delete('/banners/:id', mongoIdParam, validate, deleteBanner);

// Reviews
router.get('/reviews', getAllReviews);
router.patch('/reviews/:id', mongoIdParam, validate, updateReviewApproval);
router.delete('/reviews/:id', mongoIdParam, validate, deleteReview);

// Cloudinary uploads
router.post('/upload', upload.array('images', 8), uploadImages);

export default router;
