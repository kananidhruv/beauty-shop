import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { ApiError, asyncHandler } from '../utils/error.js';

async function getOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
}

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  const products = await Product.find({
    _id: { $in: wishlist.products },
    status: 'active',
  }).populate('category', 'name slug');
  res.json({ success: true, products });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.body.productId);
  if (!product) throw new ApiError(404, 'Product not found');
  const wishlist = await getOrCreateWishlist(req.user._id);
  const idx = wishlist.products.findIndex((p) => String(p) === String(product._id));
  let inWishlist;
  if (idx >= 0) {
    wishlist.products.splice(idx, 1);
    inWishlist = false;
  } else {
    wishlist.products.push(product._id);
    inWishlist = true;
  }
  await wishlist.save();
  res.json({
    success: true,
    inWishlist,
    message: inWishlist ? 'Added to wishlist' : 'Removed from wishlist',
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = wishlist.products.filter((p) => String(p) !== String(req.params.productId));
  await wishlist.save();
  res.json({ success: true, message: 'Removed from wishlist' });
});
