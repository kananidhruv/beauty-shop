import Order from '../models/Order.js';
import { ApiError, asyncHandler } from '../utils/error.js';
import {
  prepareOrderData,
  createOrderDocument,
  commitInventoryAndCart,
  restoreInventory,
} from '../utils/orderHelpers.js';

export const createOrder = asyncHandler(async (req, res) => {
  const paymentMethod = req.body.paymentMethod || 'cod';
  if (!['cod', 'razorpay'].includes(paymentMethod)) {
    throw new ApiError(400, 'Invalid payment method');
  }
  if (paymentMethod === 'razorpay') {
    throw new ApiError(400, 'Use the Razorpay payment endpoint for online payments');
  }

  const prepared = await prepareOrderData(req.user, { ...req.body, paymentMethod });
  const order = await createOrderDocument(prepared, 'pending');
  try {
    await commitInventoryAndCart(prepared);
  } catch (err) {
    await order.deleteOne();
    throw err;
  }

  res.status(201).json({ success: true, order, message: 'Order placed successfully' });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new ApiError(404, 'Order not found');
  if (String(order.user?._id || order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this order');
  }
  res.json({ success: true, order });
});

export const getOrderByNumber = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber }).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'Order not found');
  if (String(order.user?._id || order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this order');
  }
  res.json({ success: true, order });
});

export const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber, email } = req.body;
  if (!orderNumber) throw new ApiError(400, 'Order number is required');
  const order = await Order.findOne({ orderNumber: String(orderNumber).trim().toUpperCase() }).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'No order found with this order number');

  const isOwner = req.user && (String(order.user?._id || order.user) === String(req.user._id) || req.user.role === 'admin');
  const matchesEmail = email && order.user?.email?.toLowerCase() === String(email).trim().toLowerCase();
  if (!isOwner && !matchesEmail) {
    throw new ApiError(403, 'Enter the email address used to place this order to track it');
  }

  res.json({
    success: true,
    order: {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      total: order.total,
      items: order.items,
      shippingAddress: order.shippingAddress,
      trackingEvents: order.trackingEvents,
    },
  });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to cancel this order');
  }
  if (!['placed', 'processing'].includes(order.orderStatus)) {
    throw new ApiError(400, 'This order can no longer be cancelled');
  }
  order.orderStatus = 'cancelled';
  order.cancelledAt = new Date();
  order.trackingEvents.push({ status: 'cancelled', note: req.body?.reason || 'Cancelled by customer' });
  if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
  await order.save();
  await restoreInventory(order);
  res.json({ success: true, order, message: 'Order cancelled successfully' });
});

// Admin order management
export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, paymentStatus, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.orderStatus = status;
  if (paymentStatus && paymentStatus !== 'all') filter.paymentStatus = paymentStatus;
  if (search) {
    filter.$or = [
      { orderNumber: new RegExp(search, 'i') },
      { 'shippingAddress.fullName': new RegExp(search, 'i') },
      { 'shippingAddress.phone': new RegExp(search, 'i') },
    ];
  }
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, orders, pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, note = '' } = req.body;
  const allowed = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(orderStatus)) throw new ApiError(400, 'Invalid order status');

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.orderStatus === orderStatus) return res.json({ success: true, order });

  if (orderStatus === 'cancelled') {
    if (order.orderStatus !== 'cancelled') await restoreInventory(order);
    order.cancelledAt = new Date();
    if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
  } else if (order.orderStatus === 'cancelled') {
    // Re-cancelling stock restore on reactivation would double-count; leave as-is
  }

  order.orderStatus = orderStatus;
  order.trackingEvents.push({
    status: orderStatus,
    note: note || `Order status updated to ${orderStatus}`,
  });
  await order.save();
  res.json({ success: true, order, message: 'Order status updated' });
});

export const adminUpdatePaymentStatus = asyncHandler(async (req, res) => {
  const { paymentStatus, note = '' } = req.body;
  if (!['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
    throw new ApiError(400, 'Invalid payment status');
  }
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  order.paymentStatus = paymentStatus;
  order.trackingEvents.push({ status: `payment-${paymentStatus}`, note: note || `Payment marked as ${paymentStatus}` });
  await order.save();
  res.json({ success: true, order, message: 'Payment status updated' });
});
