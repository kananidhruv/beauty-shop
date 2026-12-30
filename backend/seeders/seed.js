import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import Review from '../models/Review.js';
import Coupon from '../models/Coupon.js';
import Banner from '../models/Banner.js';
import Order from '../models/Order.js';
import { slugify } from '../utils/slug.js';
import { generateOrderNumber } from '../utils/pricing.js';
import {
  categoriesData, productsData, couponsData, bannersData, sampleReviewsData,
} from './data.js';

export async function seedDatabase({ force = false } = {}) {
  const existing = await Product.countDocuments();
  if (existing > 0 && !force) {
    console.log(`Database already has ${existing} products. Skipping seed (use --force to reseed).`);
    return;
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}), Category.deleteMany({}), Product.deleteMany({}),
      Cart.deleteMany({}), Wishlist.deleteMany({}), Review.deleteMany({}),
      Coupon.deleteMany({}), Banner.deleteMany({}), Order.deleteMany({}),
    ]);
  }

  const categories = await Category.insertMany(
    categoriesData.map((c) => ({ ...c, slug: slugify(c.name) }))
  );
  const catMap = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  const rawProducts = productsData(catMap);
  const products = await Product.insertMany(
    rawProducts.map((p, i) => ({
      ...p,
      sku: `BB-${String(i + 1).padStart(4, '0')}`,
      slug: `${slugify(p.name)}-${i + 1}`,
      createdAt: new Date(Date.now() - (rawProducts.length - i) * 86400000),
    }))
  );

  const [admin, priya, ananya, kavya, meera, riya] = await User.create([
    {
      name: 'Glowora Admin',
      email: 'admin@glowora.in',
      password: 'Admin@1234',
      role: 'admin',
      phone: '+919876543210',
    },
    {
      name: 'Priya Sharma',
      email: 'priya@example.com',
      password: 'User@1234',
      phone: '+919876543211',
      addresses: [{
        label: 'Home',
        fullName: 'Priya Sharma',
        phone: '+919876543211',
        line1: '42 Rose Garden Lane, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
        isDefault: true,
      }],
    },
    {
      name: 'Ananya Mehta',
      email: 'ananya@example.com',
      password: 'User@1234',
      phone: '+919876543212',
    },
    { name: 'Kavya Nair', email: 'kavya@example.com', password: 'User@1234', phone: '+919876543213' },
    { name: 'Meera Kapoor', email: 'meera@example.com', password: 'User@1234', phone: '+919876543214' },
    { name: 'Riya Deshmukh', email: 'riya@example.com', password: 'User@1234', phone: '+919876543215' },
  ]);

  const demoUsers = [priya, ananya, kavya, meera, riya];
  await Promise.all([
    Cart.create({ user: admin._id }),
    ...demoUsers.map((u) => Cart.create({ user: u._id })),
    Wishlist.create({ user: admin._id }),
    Wishlist.create({ user: priya._id, products: [products[4]._id, products[16]._id] }),
    ...demoUsers.slice(1).map((u) => Wishlist.create({ user: u._id })),
  ]);

  await Coupon.insertMany(couponsData);
  await Banner.insertMany(bannersData);

  const reviews = sampleReviewsData.map((r, i) => ({
    user: demoUsers[i % demoUsers.length]._id,
    product: products[r.productIndex]._id,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    isVerifiedPurchase: true,
    isApproved: true,
    createdAt: new Date(Date.now() - (i + 1) * 43200000),
  }));
  await Review.insertMany(reviews);

  // Recalculate rating/numReviews from actual seeded review documents so the
  // displayed counts always match the reviews collection.
  await Promise.all(
    products.map(async (product) => {
      const own = reviews.filter((r) => String(r.product) === String(product._id));
      const avg = own.length ? own.reduce((s, r) => s + r.rating, 0) / own.length : 0;
      product.rating = own.length ? Math.round(avg * 10) / 10 : 0;
      product.numReviews = own.length;
      await product.save({ validateBeforeSave: false });
    })
  );

  const address = priya.addresses[0];
  const makeOrder = (productIndexes, daysAgo, orderStatus, paymentStatus, paymentMethod, couponCode = '') => {
    const items = productIndexes.map((idx) => {
      const p = products[idx];
      return {
        product: p._id,
        name: p.name,
        brand: p.brand,
        image: p.images[0],
        price: p.price,
        quantity: 1,
      };
    });
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const discount = couponCode === 'BLISS10' ? Math.round(subtotal * 0.1) : 0;
    const deliveryCharges = subtotal >= 999 ? 0 : 79;
    const total = subtotal - discount + deliveryCharges;
    const createdAt = new Date(Date.now() - daysAgo * 86400000);
    return {
      user: priya._id,
      orderNumber: generateOrderNumber(),
      items,
      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        line1: address.line1,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      paymentMethod,
      paymentStatus,
      orderStatus,
      subtotal,
      discount,
      deliveryCharges,
      total,
      couponCode,
      paymentInfo: paymentMethod === 'razorpay'
        ? { razorpayOrderId: `order_demo_${daysAgo}`, razorpayPaymentId: `pay_demo_${daysAgo}`, razorpaySignature: 'verified_demo' }
        : {},
      trackingEvents: [
        { status: 'placed', note: 'Order placed successfully', timestamp: createdAt },
        ...(orderStatus !== 'placed'
          ? [{ status: orderStatus, note: `Order is ${orderStatus}`, timestamp: new Date(createdAt.getTime() + 86400000) }]
          : []),
      ],
      createdAt,
      updatedAt: createdAt,
    };
  };

  await Order.insertMany([
    makeOrder([4, 16], 1, 'processing', 'paid', 'razorpay', 'BLISS10'),
    makeOrder([0, 9, 19], 4, 'delivered', 'paid', 'razorpay'),
    makeOrder([8, 22], 9, 'delivered', 'pending', 'cod'),
    makeOrder([16, 11], 2, 'shipped', 'paid', 'razorpay'),
  ]);

  console.log(`Seeded ${categories.length} categories, ${products.length} products, ${couponsData.length} coupons, ${bannersData.length} banners, ${reviews.length} reviews, 6 users and 4 orders.`);
  console.log('Admin: admin@glowora.in / Admin@1234  |  Customer: priya@example.com / User@1234');
}

const isDirectRun = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());
if (isDirectRun) {
  connectDB()
    .then(() => seedDatabase({ force: process.argv.includes('--force') }))
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
