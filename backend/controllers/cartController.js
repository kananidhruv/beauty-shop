import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { ApiError, asyncHandler } from '../utils/error.js';
import { evaluateCoupon, hydrateCartItems } from '../utils/cartHelpers.js';
import { calculateDelivery, round2 } from '../utils/pricing.js';

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

export async function buildCartResponse(cart) {
  let items = [];
  try {
    items = await hydrateCartItems(cart.items);
  } catch (err) {
    // Keep cart readable even if stock dropped; frontend shows stock warnings
    const products = await Product.find({ _id: { $in: cart.items.map((i) => i.product) } });
    const byId = new Map(products.map((p) => [String(p._id), p]));
    items = cart.items
      .map((item) => {
        const p = byId.get(String(item.product));
        if (!p) return null;
        return {
          product: p._id,
          name: p.name,
          slug: p.slug,
          brand: p.brand,
          image: p.images[0],
          price: p.price,
          originalPrice: p.originalPrice,
          discountPercentage: p.discountPercentage,
          quantity: item.quantity,
          stock: p.stock,
          itemTotal: round2(p.price * item.quantity),
        };
      })
      .filter(Boolean);
  }

  const subtotal = round2(items.reduce((s, i) => s + i.itemTotal, 0));
  let discount = 0;
  let coupon = null;
  let couponMessage = '';
  if (cart.couponCode) {
    try {
      const result = await evaluateCoupon(cart.couponCode, subtotal);
      discount = result.discount;
      coupon = result.coupon;
      couponMessage = result.message;
    } catch (err) {
      couponMessage = err.message;
      cart.couponCode = '';
      await cart.save({ validateBeforeSave: false });
    }
  }

  const deliveryCharges = calculateDelivery(subtotal);
  const total = round2(Math.max(0, subtotal - discount) + deliveryCharges);

  return {
    success: true,
    cart: {
      _id: cart._id,
      items,
      subtotal,
      discount,
      deliveryCharges,
      total,
      couponCode: cart.couponCode || '',
      coupon: coupon ? { code: coupon.code, description: coupon.description } : null,
      couponMessage,
      itemCount: items.reduce((s, i) => s + i.quantity, 0),
    },
  };
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json(await buildCartResponse(cart));
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Math.max(1, Number(quantity) || 1);
  const product = await Product.findOne({ _id: productId, status: 'active' });
  if (!product) throw new ApiError(404, 'Product not found');

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => String(i.product) === String(product._id));
  const desired = (existing?.quantity || 0) + qty;
  if (desired > product.stock) {
    throw new ApiError(400, `Only ${product.stock} units available in stock`);
  }
  if (existing) existing.quantity = desired;
  else cart.items.push({ product: product._id, quantity: qty });
  await cart.save();
  res.json({ ...(await buildCartResponse(cart)), message: `${product.name} added to bag` });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (Number.isNaN(quantity) || quantity < 0) throw new ApiError(400, 'Invalid quantity');
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((i) => String(i.product) === String(req.params.productId));
  if (!item) throw new ApiError(404, 'Item not found in bag');

  if (quantity === 0) {
    cart.items = cart.items.filter((i) => String(i.product) !== String(req.params.productId));
  } else {
    const product = await Product.findById(item.product);
    if (!product || quantity > product.stock) {
      throw new ApiError(400, `Only ${product?.stock || 0} units available`);
    }
    item.quantity = quantity;
  }
  await cart.save();
  res.json(await buildCartResponse(cart));
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const before = cart.items.length;
  cart.items = cart.items.filter((i) => String(i.product) !== String(req.params.productId));
  if (cart.items.length === before) throw new ApiError(404, 'Item not found in bag');
  await cart.save();
  res.json({ ...(await buildCartResponse(cart)), message: 'Item removed from bag' });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $set: { items: [], couponCode: '' } });
  res.json({ success: true, message: 'Bag cleared' });
});

export const applyCoupon = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const cart = await getOrCreateCart(req.user._id);
  if (!code) {
    cart.couponCode = '';
    await cart.save();
    return res.json({ ...(await buildCartResponse(cart)), message: 'Coupon removed' });
  }
  const subtotal = round2(cart.items.length ? (await hydrateCartItems(cart.items)).reduce((s, i) => s + i.itemTotal, 0) : 0);
  const { message } = await evaluateCoupon(code, subtotal);
  cart.couponCode = code;
  await cart.save();
  res.json({ ...(await buildCartResponse(cart)), message });
});

export const mergeCart = asyncHandler(async (req, res) => {
  const incoming = Array.isArray(req.body.items) ? req.body.items : [];
  const cart = await getOrCreateCart(req.user._id);
  for (const entry of incoming) {
    if (!entry?.productId || !String(entry.productId).match(/^[0-9a-fA-F]{24}$/)) continue;
    const product = await Product.findOne({ _id: entry.productId, status: 'active' });
    if (!product) continue;
    const existing = cart.items.find((i) => String(i.product) === String(product._id));
    const qty = Math.min(product.stock, (existing?.quantity || 0) + Math.max(1, Number(entry.quantity) || 1));
    if (qty <= 0) continue;
    if (existing) existing.quantity = qty;
    else cart.items.push({ product: product._id, quantity: qty });
  }
  await cart.save();
  res.json(await buildCartResponse(cart));
});
