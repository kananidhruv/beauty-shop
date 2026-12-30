import Coupon from '../models/Coupon.js';
import { ApiError, asyncHandler } from '../utils/error.js';
import { evaluateCoupon } from '../utils/cartHelpers.js';

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  if (!code) throw new ApiError(400, 'Coupon code is required');
  const { discount, coupon, message } = await evaluateCoupon(code, subtotal);
  res.json({
    success: true,
    discount,
    message,
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
    },
  });
});

export const getPublicCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find({ isActive: true, expiresAt: { $gt: new Date() } })
    .select('code description discountType discountValue minOrderAmount maxDiscount expiresAt')
    .sort({ createdAt: -1 })
    .limit(8);
  res.json({ success: true, coupons });
});

export const getCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.body, code: String(req.body.code).trim().toUpperCase() };
  if (await Coupon.findOne({ code: data.code })) throw new ApiError(409, 'Coupon code already exists');
  if (data.discountType === 'percentage' && Number(data.discountValue) > 100) {
    throw new ApiError(400, 'Percentage discount cannot exceed 100%');
  }
  const coupon = await Coupon.create(data);
  res.status(201).json({ success: true, coupon, message: 'Coupon created' });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  const data = { ...req.body };
  if (data.code) data.code = String(data.code).trim().toUpperCase();
  Object.assign(coupon, data);
  await coupon.save();
  res.json({ success: true, coupon, message: 'Coupon updated' });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  await coupon.deleteOne();
  res.json({ success: true, message: 'Coupon deleted' });
});
