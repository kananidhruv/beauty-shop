import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { ApiError, asyncHandler } from '../utils/error.js';
import { recalcProductRating } from './productController.js';

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

export const getFeaturedReviews = asyncHandler(async (_req, res) => {
  const reviews = await Review.find({ isApproved: true, rating: { $gte: 4 } })
    .populate('user', 'name avatar')
    .populate('product', 'name slug images')
    .sort({ rating: -1, createdAt: -1 })
    .limit(6);
  res.json({ success: true, reviews });
});

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const { productId, rating, title = '', comment } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const purchased = await Order.exists({
    user: req.user._id,
    'items.product': productId,
    orderStatus: { $ne: 'cancelled' },
  });

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, product: productId },
    {
      $set: {
        rating,
        title,
        comment,
        isVerifiedPurchase: Boolean(purchased),
        isApproved: true,
      },
    },
    { new: true, upsert: true, runValidators: true }
  ).populate('user', 'name avatar');

  await recalcProductRating(productId);
  res.status(201).json({ success: true, review, message: 'Thank you for your review!' });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to delete this review');
  }
  const productId = review.product;
  await review.deleteOne();
  await recalcProductRating(productId);
  res.json({ success: true, message: 'Review deleted' });
});

export const getAllReviews = asyncHandler(async (req, res) => {
  const { approved, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (approved === 'true' || approved === 'false') filter.isApproved = approved === 'true';
  if (search) {
    filter.$or = [
      { comment: new RegExp(search, 'i') },
      { title: new RegExp(search, 'i') },
    ];
  }
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'name email')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Review.countDocuments(filter),
  ]);
  res.json({ success: true, reviews, pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
});

export const updateReviewApproval = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  review.isApproved = req.body.isApproved !== undefined ? Boolean(req.body.isApproved) : !review.isApproved;
  await review.save();
  await recalcProductRating(review.product);
  res.json({ success: true, review, message: 'Review updated' });
});
