import User from '../models/User.js';
import Order from '../models/Order.js';
import { ApiError, asyncHandler } from '../utils/error.js';

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'avatar'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) req.user[key] = req.body[key];
  }
  await req.user.save();
  res.json({ success: true, user: req.user, message: 'Profile updated successfully' });
});

export const addAddress = asyncHandler(async (req, res) => {
  const address = req.body;
  if (address.isDefault) {
    req.user.addresses.forEach((a) => (a.isDefault = false));
  }
  req.user.addresses.push(address);
  if (req.user.addresses.length === 1) req.user.addresses[0].isDefault = true;
  await req.user.save();
  res.status(201).json({ success: true, user: req.user, message: 'Address saved' });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.id);
  if (!address) throw new ApiError(404, 'Address not found');
  if (req.body.isDefault) {
    req.user.addresses.forEach((a) => (a.isDefault = false));
  }
  Object.assign(address, req.body);
  await req.user.save();
  res.json({ success: true, user: req.user, message: 'Address updated' });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.id);
  if (!address) throw new ApiError(404, 'Address not found');
  address.deleteOne();
  if (req.user.addresses.length && !req.user.addresses.some((a) => a.isDefault)) {
    req.user.addresses[0].isDefault = true;
  }
  await req.user.save();
  res.json({ success: true, user: req.user, message: 'Address removed' });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

// Admin customer management
export const listCustomers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const filter = { role: 'user' };
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
      { phone: new RegExp(search, 'i') },
    ];
  }
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [customers, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);
  const orderStats = await Order.aggregate([
    { $group: { _id: '$user', totalOrders: { $sum: 1 }, totalSpent: { $sum: '$total' } } },
  ]);
  const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));
  const data = customers.map((c) => {
    const obj = c.toObject();
    const stats = statsMap.get(String(c._id));
    return { ...obj, totalOrders: stats?.totalOrders || 0, totalSpent: stats?.totalSpent || 0 };
  });
  res.json({ success: true, customers: data, pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'Customer not found');
  const allowed = ['name', 'email', 'phone', 'role', 'isActive'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) user[key] = req.body[key];
  }
  await user.save();
  res.json({ success: true, user, message: 'Customer updated' });
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'Customer not found');
  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own account');
  }
  await user.deleteOne();
  res.json({ success: true, message: 'Customer deleted' });
});
