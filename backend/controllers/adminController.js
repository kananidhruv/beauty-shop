import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Coupon from '../models/Coupon.js';
import { asyncHandler } from '../utils/error.js';
import { round2 } from '../utils/pricing.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const days = Math.min(90, Math.max(7, Number(req.query.days) || 14));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [
    totalCustomers,
    totalProducts,
    orderStats,
    revenueResult,
    recentOrders,
    lowStockProducts,
    topProducts,
    categorySales,
    orderStatusCounts,
    pendingReviews,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          paidOrders: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, 1, 0] } },
          totalRevenue: { $sum: { $cond: [{ $ne: ['$orderStatus', 'cancelled'] }, '$total', 0] } },
          collectedRevenue: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$total', 0] } },
        },
      },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(8),
    Product.find({ stock: { $lte: 10 }, status: 'active' }).select('name brand stock images').sort({ stock: 1 }).limit(6),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          units: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          image: { $first: '$items.image' },
          brand: { $first: '$items.brand' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.brand', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
      { $sort: { revenue: -1 } },
      { $limit: 6 },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Review.countDocuments({ isApproved: false }),
  ]);

  const revenueMap = new Map(revenueResult.map((r) => [r._id, r]));
  const revenueAnalytics = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    revenueAnalytics.push({
      date: key,
      revenue: round2(revenueMap.get(key)?.revenue || 0),
      orders: revenueMap.get(key)?.orders || 0,
    });
  }

  const s = orderStats[0] || {};
  res.json({
    success: true,
    stats: {
      totalSales: round2(s.totalRevenue || 0),
      collectedRevenue: round2(s.collectedRevenue || 0),
      totalOrders: s.totalOrders || 0,
      paidOrders: s.paidOrders || 0,
      totalCustomers,
      totalProducts,
      pendingReviews,
      activeCoupons: await Coupon.countDocuments({ isActive: true, expiresAt: { $gt: new Date() } }),
    },
    revenueAnalytics,
    recentOrders,
    lowStockProducts,
    topProducts,
    categorySales,
    orderStatusCounts: orderStatusCounts.reduce((acc, c) => ({ ...acc, [c._id]: c.count }), {}),
  });
});
