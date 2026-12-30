import Newsletter from '../models/Newsletter.js';
import { ApiError, asyncHandler } from '../utils/error.js';

export const subscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new ApiError(400, 'Please enter a valid email address');
  await Newsletter.findOneAndUpdate(
    { email },
    { $set: { isActive: true } },
    { upsert: true, new: true }
  );
  res.json({ success: true, message: 'You are now subscribed to Glowora updates!' });
});

export const getSubscribers = asyncHandler(async (_req, res) => {
  const subscribers = await Newsletter.find({ isActive: true }).sort({ createdAt: -1 });
  res.json({ success: true, subscribers });
});
