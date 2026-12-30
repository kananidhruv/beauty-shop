import Banner from '../models/Banner.js';
import { ApiError, asyncHandler } from '../utils/error.js';

export const getBanners = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.position) filter.position = req.query.position;
  const banners = await Banner.find(filter).sort({ sortOrder: 1, createdAt: -1 });
  res.json({ success: true, banners });
});

export const getAdminBanners = asyncHandler(async (_req, res) => {
  const banners = await Banner.find().sort({ sortOrder: 1, createdAt: -1 });
  res.json({ success: true, banners });
});

export const createBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.create(req.body);
  res.status(201).json({ success: true, banner, message: 'Banner created' });
});

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw new ApiError(404, 'Banner not found');
  for (const key of ['title', 'subtitle', 'description', 'badge', 'image', 'ctaText', 'ctaLink', 'position', 'isActive', 'sortOrder']) {
    if (req.body[key] !== undefined) banner[key] = req.body[key];
  }
  await banner.save();
  res.json({ success: true, banner, message: 'Banner updated' });
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw new ApiError(404, 'Banner not found');
  await banner.deleteOne();
  res.json({ success: true, message: 'Banner deleted' });
});
