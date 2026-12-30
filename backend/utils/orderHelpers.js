import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import { calculateOrderTotals } from './cartHelpers.js';
import { generateOrderNumber } from './pricing.js';
import { ApiError } from './error.js';

export async function prepareOrderData(user, payload) {
  const { items, shippingAddress, paymentMethod = 'cod', couponCode = '', notes = '' } = payload;
  if (!shippingAddress) throw new ApiError(400, 'Shipping address is required');

  let sourceItems = items;
  if (!Array.isArray(sourceItems) || !sourceItems.length) {
    const cart = await Cart.findOne({ user: user._id });
    sourceItems = cart?.items || [];
  }
  sourceItems = sourceItems
    .filter((i) => i && (i.product || i.productId))
    .map((i) => ({ product: i.product || i.productId, quantity: i.quantity }));

  const totals = await calculateOrderTotals(sourceItems, couponCode);
  return {
    totals,
    shippingAddress,
    paymentMethod,
    notes,
    orderNumber: generateOrderNumber(),
    user,
  };
}

export async function createOrderDocument(prepared, paymentStatus = 'pending') {
  const { totals, shippingAddress, paymentMethod, notes, orderNumber, user } = prepared;
  const order = await Order.create({
    user: user._id,
    orderNumber,
    items: totals.items.map((i) => ({
      product: i.product,
      name: i.name,
      brand: i.brand,
      image: i.image,
      price: i.price,
      quantity: i.quantity,
    })),
    shippingAddress,
    paymentMethod,
    paymentStatus,
    orderStatus: 'placed',
    subtotal: totals.subtotal,
    discount: totals.discount,
    deliveryCharges: totals.deliveryCharges,
    total: totals.total,
    couponCode: totals.coupon?.code || '',
    notes,
    trackingEvents: [{ status: 'placed', note: 'Order placed successfully' }],
  });
  return order;
}

export async function commitInventoryAndCart(prepared) {
  const { totals, user } = prepared;
  for (const item of totals.items) {
    const updated = await Product.updateOne(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity, soldCount: item.quantity } }
    );
    if (!updated.modifiedCount) {
      throw new ApiError(400, `Insufficient stock for "${item.name}"`);
    }
  }
  if (totals.coupon) {
    await Coupon.updateOne({ _id: totals.coupon._id }, { $inc: { usedCount: 1 } });
  }
  await Cart.updateOne({ user: user._id }, { $set: { items: [], couponCode: '' } });
}

export async function restoreInventory(order) {
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity, soldCount: -item.quantity } }
    );
  }
  if (order.couponCode) {
    await Coupon.updateOne({ code: order.couponCode }, { $inc: { usedCount: -1 } });
  }
}
