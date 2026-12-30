import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { calculateDelivery, round2 } from './pricing.js';
import { ApiError } from './error.js';

export async function hydrateCartItems(items = []) {
  const ids = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: ids }, status: 'active' }).populate(
    'category',
    'name slug'
  );
  const byId = new Map(products.map((p) => [p._id.toString(), p]));

  const hydrated = [];
  for (const item of items) {
    const product = byId.get(String(item.product));
    if (!product) continue;
    const quantity = Math.max(1, Number(item.quantity) || 1);
    if (quantity > product.stock) {
      throw new ApiError(400, `Only ${product.stock} units of "${product.name}" are available`);
    }
    hydrated.push({
      product: product._id,
      name: product.name,
      slug: product.slug,
      brand: product.brand,
      image: product.images[0],
      price: product.price,
      originalPrice: product.originalPrice,
      discountPercentage: product.discountPercentage,
      quantity,
      stock: product.stock,
      category: product.category,
      itemTotal: round2(product.price * quantity),
    });
  }
  return hydrated;
}

export async function evaluateCoupon(code, subtotal) {
  if (!code) return { discount: 0, coupon: null, message: '' };
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon || !coupon.isActive) {
    throw new ApiError(400, 'Invalid or inactive coupon code');
  }
  if (coupon.expiresAt < new Date()) {
    throw new ApiError(400, 'This coupon has expired');
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, 'This coupon has reached its usage limit');
  }
  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(
      400,
      `Add items worth ₹${(coupon.minOrderAmount - subtotal).toFixed(0)} more to use ${coupon.code}`
    );
  }
  let discount =
    coupon.discountType === 'percentage'
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue;
  if (coupon.discountType === 'percentage' && coupon.maxDiscount > 0) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = round2(Math.min(discount, subtotal));
  return { discount, coupon, message: `${coupon.code} applied!` };
}

export async function calculateOrderTotals(items, couponCode = '') {
  const hydrated = await hydrateCartItems(items);
  if (!hydrated.length) throw new ApiError(400, 'Your cart is empty');
  const subtotal = round2(hydrated.reduce((sum, i) => sum + i.itemTotal, 0));
  const { discount, coupon } = await evaluateCoupon(couponCode, subtotal);
  const deliveryCharges = calculateDelivery(subtotal);
  const total = round2(Math.max(0, subtotal - discount) + deliveryCharges);
  return { items: hydrated, subtotal, discount, deliveryCharges, total, coupon };
}
