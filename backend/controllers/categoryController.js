import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { ApiError, asyncHandler } from '../utils/error.js';

export const getCategories = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 });
  const counts = await Product.aggregate([
    { $match: { status: 'active' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    categories: categories.map((c) => ({ ...c.toObject(), productCount: countMap.get(String(c._id)) || 0 })),
  });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) throw new ApiError(404, 'Category not found');
  const products = await Product.find({ category: category._id, status: 'active' });
  res.json({ success: true, category, products });
});

export const createCategory = asyncHandler(async (req, res) => {
  const exists = await Category.findOne({ name: req.body.name.trim() });
  if (exists) throw new ApiError(409, 'Category already exists');
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category, message: 'Category created' });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  for (const key of ['name', 'description', 'image', 'icon', 'isActive', 'sortOrder']) {
    if (req.body[key] !== undefined) category[key] = req.body[key];
  }
  category.slug = undefined; // regenerate from name in pre-validate hook
  await category.save();
  res.json({ success: true, category, message: 'Category updated' });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  const inUse = await Product.countDocuments({ category: category._id });
  if (inUse > 0) throw new ApiError(400, `Cannot delete category with ${inUse} products. Reassign them first.`);
  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted' });
});
