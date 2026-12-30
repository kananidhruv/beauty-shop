import crypto from 'crypto';
import razorpay, { isRazorpayConfigured } from '../config/razorpay.js';
import { env } from '../config/env.js';
import Order from '../models/Order.js';
import { ApiError, asyncHandler } from '../utils/error.js';
import { prepareOrderData, createOrderDocument, commitInventoryAndCart } from '../utils/orderHelpers.js';

export const getPaymentConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    razorpayEnabled: isRazorpayConfigured,
    keyId: env.razorpay.keyId || '',
    currency: 'INR',
    freeDeliveryThreshold: env.freeDeliveryThreshold,
    deliveryCharge: env.deliveryCharge,
  });
});

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  if (!isRazorpayConfigured || !razorpay) {
    throw new ApiError(503, 'Razorpay is not configured on the server. Please use Cash on Delivery.');
  }

  const prepared = await prepareOrderData(req.user, req.body);
  const amountPaise = Math.round(prepared.totals.total * 100);

  let rzpOrder;
  try {
    rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: prepared.orderNumber.slice(0, 40),
      notes: { orderNumber: prepared.orderNumber, userId: String(req.user._id) },
    });
  } catch (err) {
    throw new ApiError(502, err?.error?.description || 'Unable to initiate Razorpay payment');
  }

  const order = await createOrderDocument(prepared, 'pending');
  order.paymentInfo.razorpayOrderId = rzpOrder.id;
  await order.save();

  res.status(201).json({
    success: true,
    order,
    razorpay: {
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: env.razorpay.keyId,
    },
  });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
    throw new ApiError(400, 'Missing payment verification details');
  }

  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const provided = Buffer.from(razorpay_signature, 'hex');
  const expectedBuf = Buffer.from(expected, 'hex');
  const isValid =
    provided.length === expectedBuf.length &&
    crypto.timingSafeEqual(provided, expectedBuf);

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');
  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to verify this order');
  }

  if (!isValid || order.paymentInfo.razorpayOrderId !== razorpay_order_id) {
    order.paymentStatus = 'failed';
    order.trackingEvents.push({ status: 'payment-failed', note: 'Payment signature verification failed' });
    await order.save();
    throw new ApiError(400, 'Payment verification failed. Please retry.');
  }

  if (order.paymentStatus === 'paid') {
    return res.json({ success: true, order, message: 'Payment already verified' });
  }

  order.paymentStatus = 'paid';
  order.paymentInfo.razorpayPaymentId = razorpay_payment_id;
  order.paymentInfo.razorpaySignature = razorpay_signature;
  order.trackingEvents.push({ status: 'payment-confirmed', note: `Payment received (${razorpay_payment_id})` });
  await order.save();

  // Use stored order items for inventory commit (cart was snapshapshotted at order creation)
  await commitInventoryAndCart({
    user: req.user,
    totals: {
      items: order.items.map((i) => ({
        product: i.product,
        name: i.name,
        quantity: i.quantity,
      })),
      coupon: order.couponCode ? { code: order.couponCode } : null,
    },
  });

  res.json({ success: true, order, message: 'Payment verified successfully' });
});
