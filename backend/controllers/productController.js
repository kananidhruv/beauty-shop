import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { ApiError, asyncHandler } from '../utils/error.js';

export async function recalcProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    { $group: { _id: '$product', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(productId, {
    rating: stats[0] ? Math.round(stats[0].average * 10) / 10 : 0,
    numReviews: stats[0]?.count || 0,
  });
}

function buildProductFilter(query) {
  const filter = { status: 'active' };

  if (query.category && query.category !== 'all') {
    if (query.category.match(/^[0-9a-fA-F]{24}$/)) {
      filter.category = query.category;
    } else {
      filter.category = { $in: [] }; // resolved asynchronously
    }
  }
  if (query.brand) {
    const brands = String(query.brand).split(',').map((b) => b.trim()).filter(Boolean);
    if (brands.length) filter.brand = { $in: brands };
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice !== undefined) filter.price.$lte = Number(query.maxPrice);
  }
  if (query.rating) filter.rating = { $gte: Number(query.rating) };
  if (query.inStock === 'true' || query.availability === 'in-stock') filter.stock = { $gt: 0 };
  if (query.featured === 'true') filter.isFeatured = true;
  if (query.bestSeller === 'true') filter.isBestSeller = true;
  if (query.newArrival === 'true') filter.isNewArrival = true;
  if (query.trending === 'true') filter.isTrending = true;
  if (query.search) filter.$text = { $search: String(query.search).trim() };

  return filter;
}

function buildSort(sort) {
  switch (sort) {
    case 'price-asc': return { price: 1 };
    case 'price-desc': return { price: -1 };
    case 'newest': return { createdAt: -1 };
    case 'best-selling': return { soldCount: -1, createdAt: -1 };
    case 'top-rated': return { rating: -1, numReviews: -1 };
    default: return { isFeatured: -1, createdAt: -1 };
  }
}

export const getProducts = asyncHandler(async (req, res) => {
  const filter = buildProductFilter(req.query);
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 12));

  if (
    req.query.category &&
    req.query.category !== 'all' &&
    !String(req.query.category).match(/^[0-9a-fA-F]{24}$/)
  ) {
    const cats = await Category.find({ slug: req.query.category }).select('_id');
    if (!cats.length) {
      return res.json({
        success: true,
        products: [],
        pagination: { total: 0, page: 1, limit, pages: 0 },
        filters: { brands: [], priceRange: { min: 0, max: 0 } },
      });
    }
    filter.category = { $in: cats.map((c) => c._id) };
  }

  const [products, total, brands, priceRange, categories] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug image')
      .sort(buildSort(req.query.sort))
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
    Product.distinct('brand', { status: 'active' }),
    Product.aggregate([{ $match: { status: 'active' } }, { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } }]),
    Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).select('name slug image'),
  ]);

  res.json({
    success: true,
    products,
    categories,
    filters: {
      brands: brands.sort(),
      priceRange: { min: Math.floor(priceRange[0]?.min || 0), max: Math.ceil(priceRange[0]?.max || 5000) },
    },
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  });
});

export const getProductsByIds = asyncHandler(async (req, res) => {
  const ids = String(req.query.ids || '').split(',').filter(Boolean);
  if (!ids.length) return res.json({ success: true, products: [] });
  const products = await Product.find({ _id: { $in: ids }, status: 'active' }).populate('category', 'name slug');
  res.json({ success: true, products });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, status: 'active' })
    .populate('category', 'name slug image');

  if (!product) throw new ApiError(404, 'Product not found');

  const [reviews, related] = await Promise.all([
    Review.find({ product: product._id, isApproved: true })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 }),
    Product.find({
      category: product.category._id,
      status: 'active',
      _id: { $ne: product._id },
    }).limit(6),
  ]);

  res.json({ success: true, product, reviews, related });
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.images = Array.isArray(data.images) ? data.images.filter(Boolean) : [data.images].filter(Boolean);
  if (typeof data.tags === 'string') data.tags = data.tags.split(',').map((t) => t.trim()).filter(Boolean);
  data.price = Number(data.price);
  data.originalPrice = Number(data.originalPrice || data.price);
  data.stock = Number(data.stock || 0);
  data.discountPercentage = undefined;
  const product = await Product.create(data);
  res.status(201).json({ success: true, product, message: 'Product created' });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  const data = { ...req.body };
  if (data.images !== undefined) {
    data.images = Array.isArray(data.images) ? data.images.filter(Boolean) : [data.images].filter(Boolean);
  }
  if (typeof data.tags === 'string') data.tags = data.tags.split(',').map((t) => t.trim()).filter(Boolean);
  for (const key of ['price', 'originalPrice', 'stock', 'soldCount']) {
    if (data[key] !== undefined) data[key] = Number(data[key]);
  }
  delete data.discountPercentage;
  delete data.slug;
  Object.assign(product, data);
  await product.save();
  res.json({ success: true, product, message: 'Product updated' });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  await Promise.all([
    product.deleteOne(),
    Review.deleteMany({ product: product._id }),
  ]);
  res.json({ success: true, message: 'Product deleted' });
});

export const getAdminProducts = asyncHandler(async (req, res) => {
  const { search, category, page = 1, limit = 20, lowStock } = req.query;
  const filter = {};
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { brand: new RegExp(search, 'i') },
      { sku: new RegExp(search, 'i') },
    ];
  }
  if (category && category !== 'all') filter.category = category;
  if (lowStock === 'true') filter.stock = { $lte: 10 };

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name').sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, products, pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
});

export const getFilterMeta = asyncHandler(async (_req, res) => {
  const [brands, categories, priceRange] = await Promise.all([
    Product.distinct('brand', { status: 'active' }),
    Category.find({ isActive: true }).select('name slug image'),
    Product.aggregate([{ $match: { status: 'active' } }, { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } }]),
  ]);
  res.json({
    success: true,
    brands: brands.sort(),
    categories,
    priceRange: { min: Math.floor(priceRange[0]?.min || 0), max: Math.ceil(priceRange[0]?.max || 5000) },
  });
});
