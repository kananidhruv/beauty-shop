import { body, param, validationResult } from 'express-validator';
import { ApiError } from '../utils/error.js';

export function validate(req, _res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return next(new ApiError(400, result.array()[0].msg, result.array()));
  }
  next();
}

const passwordRule = () =>
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters');

export const authValidators = {
  register: [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters'),
    body('email').trim().isEmail().withMessage('Please enter a valid email'),
    passwordRule(),
    body('phone').optional({ checkFalsy: true }).trim().isLength({ min: 10, max: 15 }).withMessage('Enter a valid phone number'),
  ],
  login: [
    body('email').trim().isEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  forgotPassword: [
    body('email').trim().isEmail().withMessage('Please enter a valid email'),
  ],
  resetPassword: [
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
};

export const addressValidators = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('phone').trim().matches(/^[0-9+\-\s]{10,15}$/).withMessage('Enter a valid phone number'),
  body('line1').trim().notEmpty().withMessage('Address line 1 is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('pincode').trim().matches(/^[0-9]{6}$/).withMessage('Enter a valid 6-digit pincode'),
];

export const productValidators = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('category').isMongoId().withMessage('Select a valid category'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('images').isArray({ min: 1 }).withMessage('At least one image is required'),
  body('price').isNumeric().withMessage('Price must be a number'),
  body('originalPrice').isNumeric().withMessage('Original price must be a number'),
  body('stock').isNumeric().withMessage('Stock must be a number'),
];

export const categoryValidators = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
];

export const reviewValidators = [
  body('productId').isMongoId().withMessage('Valid product ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').trim().isLength({ min: 5, max: 1500 }).withMessage('Review must be 5-1500 characters'),
];

export const couponValidators = [
  body('code').trim().isLength({ min: 3, max: 30 }).withMessage('Coupon code must be 3-30 characters'),
  body('discountType').isIn(['percentage', 'fixed']).withMessage('Invalid discount type'),
  body('discountValue').isNumeric().withMessage('Discount value must be a number'),
  body('expiresAt').isISO8601().withMessage('Enter a valid expiry date'),
];

export const mongoIdParam = [
  param('id').optional().isMongoId().withMessage('Invalid ID'),
  param('productId').optional().isMongoId().withMessage('Invalid ID'),
];
