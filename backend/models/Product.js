import mongoose from 'mongoose';
import { slugify } from '../utils/slug.js';
import { calculateDiscountPercent } from '../utils/pricing.js';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 160 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: [true, 'Brand is required'], trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    shortDescription: { type: String, trim: true, default: '' },
    description: { type: String, required: [true, 'Description is required'] },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one product image is required',
      },
    },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be positive'] },
    originalPrice: { type: Number, required: [true, 'Original price is required'], min: [1, 'Original price must be positive'] },
    stock: { type: Number, required: [true, 'Stock is required'], min: [0, 'Stock cannot be negative'], default: 0 },
    sku: { type: String, unique: true, sparse: true, trim: true },
    size: { type: String, default: '' },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0, index: true },
    tags: [String],
    ingredients: { type: String, default: '' },
    howToUse: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'draft', 'archived'], default: 'active', index: true },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.virtual('discountPercentage').get(function () {
  return calculateDiscountPercent(this.price, this.originalPrice);
});

productSchema.pre('validate', function (next) {
  if (this.name && !this.slug) {
    const base = slugify(this.name);
    this.slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  if (this.originalPrice < this.price) this.originalPrice = this.price;
  next();
});

productSchema.index({ name: 'text', brand: 'text', description: 'text', tags: 'text' });

export default mongoose.model('Product', productSchema);
