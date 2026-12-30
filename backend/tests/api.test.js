import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import mongoose from 'mongoose';

let mongod;
let app;
let userToken;
let adminToken;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'beauty-bliss-test-secret-at-least-32-chars-long';
  mongod = await MongoMemoryServer.create({ instance: { dbName: 'beauty-bliss-test' } });
  process.env.MONGO_URI = mongod.getUri('beauty-bliss-test');
  const { connectDB } = await import('../config/db.js');
  const { seedDatabase } = await import('../seeders/seed.js');
  await connectDB();
  await seedDatabase({ force: true });
  app = (await import('../app.js')).default;
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('catalog, filters, sorting and public config', async () => {
  const cats = await request(app).get('/api/categories').expect(200);
  assert.equal(cats.body.categories.length, 10);

  const products = await request(app).get('/api/products?limit=50').expect(200);
  assert.equal(products.body.products.length, 34);
  const slug = products.body.products[0].slug;

  await request(app).get(`/api/products/${slug}`).expect(200);
  await request(app).get('/api/products/filter-meta').expect(200);
  await request(app).get('/api/reviews/featured').expect(200);
  await request(app).get('/api/banners').expect(200);

  const sorted = await request(app).get('/api/products?sort=price-asc&limit=50').expect(200);
  const prices = sorted.body.products.map((p) => p.price);
  assert.ok(prices.every((v, i) => i === 0 || prices[i - 1] <= v));

  const search = await request(app).get('/api/products?search=lipstick').expect(200);
  assert.ok(search.body.products.length > 0);

  const cfg = await request(app).get('/api/payments/config').expect(200);
  assert.equal(cfg.body.freeDeliveryThreshold, 999);
  assert.equal(cfg.body.keySecret, undefined);
});

test('auth register, login, profile, password reset and addresses', async () => {
  const email = `test${Date.now()}@example.com`;
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test Shopper', email, password: 'Test@1234', phone: '9876543210' })
    .expect(201);
  userToken = reg.body.token;
  assert.ok(userToken);

  await request(app).get('/api/auth/me').set('Authorization', `Bearer ${userToken}`).expect(200);
  await request(app).post('/api/auth/login').send({ email, password: 'Test@1234' }).expect(200);

  const forgot = await request(app).post('/api/auth/forgot-password').send({ email }).expect(200);
  if (forgot.body.devToken) {
    await request(app)
      .post(`/api/auth/reset-password/${forgot.body.devToken}`)
      .send({ password: 'Reset@1234' })
      .expect(200);
    const relogin = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'Reset@1234' })
      .expect(200);
    userToken = relogin.body.token;
    await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ currentPassword: 'Reset@1234', newPassword: 'Test@1234' })
      .expect(200);
  }

  await request(app)
    .patch('/api/users/profile')
    .set('Authorization', `Bearer ${userToken}`)
    .send({ name: 'Test Shopper Updated' })
    .expect(200);

  const addr = {
    label: 'Home', fullName: 'Test Shopper Updated', phone: '9876543210',
    line1: '10 Rose Lane', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', isDefault: true,
  };
  const added = await request(app)
    .post('/api/users/addresses')
    .set('Authorization', `Bearer ${userToken}`)
    .send(addr)
    .expect(201);
  await request(app)
    .patch(`/api/users/addresses/${added.body.user.addresses[0]._id}`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ ...addr, line1: '12 Rose Lane' })
    .expect(200);
});

test('cart, wishlist, coupon, COD order, tracking, reviews and stock restoration', async () => {
  const { body: catalog } = await request(app).get('/api/products?limit=3').expect(200);
  const [p1, p2] = catalog.products;
  const initialStock = p1.stock;
  const auth = `Bearer ${userToken}`;

  await request(app).post('/api/cart').set('Authorization', auth).send({ productId: p1._id, quantity: 2 }).expect(200);
  await request(app).post('/api/cart').set('Authorization', auth).send({ productId: p2._id, quantity: 1 }).expect(200);
  await request(app).patch(`/api/cart/item/${p1._id}`).set('Authorization', auth).send({ quantity: 3 }).expect(200);
  const coupon = await request(app).post('/api/cart/coupon').set('Authorization', auth).send({ code: 'BLISS10' }).expect(200);
  assert.equal(coupon.body.cart.couponCode, 'BLISS10');
  assert.ok(coupon.body.cart.discount > 0);

  await request(app).post('/api/wishlist/toggle').set('Authorization', auth).send({ productId: p1._id }).expect(200);
  const wl = await request(app).get('/api/wishlist').set('Authorization', auth).expect(200);
  assert.equal(wl.body.products.length, 1);
  await request(app).delete(`/api/wishlist/${p1._id}`).set('Authorization', auth).expect(200);

  const shippingAddress = {
    fullName: 'Test Shopper Updated', phone: '9876543210',
    line1: '12 Rose Lane', city: 'Mumbai', state: 'Maharashtra', pincode: '400001',
  };
  const created = await request(app)
    .post('/api/orders')
    .set('Authorization', auth)
    .send({ paymentMethod: 'cod', shippingAddress, couponCode: 'BLISS10' })
    .expect(201);
  const { _id: orderId, orderNumber } = created.body.order;

  await request(app).get(`/api/orders/${orderId}`).set('Authorization', auth).expect(200);
  await request(app).get(`/api/orders/number/${orderNumber}`).set('Authorization', auth).expect(200);
  await request(app).post('/api/orders/track').send({ orderNumber, email: 'test@example.com' }).expect(403);
  await request(app).post('/api/newsletter').send({ email: 'newsletter@example.com' }).expect(200);

  const review = await request(app)
    .post('/api/reviews')
    .set('Authorization', auth)
    .send({ productId: p1._id, rating: 5, comment: 'Fantastic quality and finish!' })
    .expect(201);
  const reviews = await request(app).get(`/api/reviews/product/${p1._id}`).expect(200);
  assert.ok(reviews.body.reviews.some((r) => r._id === review.body.review._id));
  await request(app).delete(`/api/reviews/${review.body.review._id}`).set('Authorization', auth).expect(200);

  await request(app).post(`/api/orders/${orderId}/cancel`).set('Authorization', auth).send({ reason: 'Test cancel' }).expect(200);
  const afterCancel = await request(app).get(`/api/products/${p1.slug}`).expect(200);
  assert.equal(afterCancel.body.product.stock, initialStock);
});

test('admin dashboard, authorization and CRUD', async () => {
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@glowora.in', password: 'Admin@1234' })
    .expect(200);
  adminToken = login.body.token;
  const auth = `Bearer ${adminToken}`;

  const dash = await request(app).get('/api/admin/dashboard?days=7').set('Authorization', auth).expect(200);
  assert.equal(dash.body.revenueAnalytics.length, 7);
  assert.ok(dash.body.stats.totalProducts >= 34);
  await request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${userToken}`).expect(403);
  await request(app).get('/api/admin/dashboard').expect(401);

  const allCats = await request(app).get('/api/admin/categories?all=true').set('Authorization', auth).expect(200);
  const realCategoryId = allCats.body.categories[0]._id;

  const cat = await request(app)
    .post('/api/admin/categories')
    .set('Authorization', auth)
    .send({ name: 'Admin Test Category' })
    .expect(201);
  await request(app)
    .put(`/api/admin/categories/${cat.body.category._id}`)
    .set('Authorization', auth)
    .send({ name: 'Admin Test Category Updated' })
    .expect(200);
  await request(app).delete(`/api/admin/categories/${cat.body.category._id}`).set('Authorization', auth).expect(200);

  const prod = await request(app)
    .post('/api/admin/products')
    .set('Authorization', auth)
    .send({
      name: 'Admin Test Serum', brand: 'Glow Lab', category: realCategoryId,
      description: 'Hydrating serum', images: ['https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800'],
      price: 499, originalPrice: 699, stock: 15,
    })
    .expect(201);
  await request(app)
    .put(`/api/admin/products/${prod.body.product._id}`)
    .set('Authorization', auth)
    .send({ price: 449, stock: 20 })
    .expect(200);
  await request(app).delete(`/api/admin/products/${prod.body.product._id}`).set('Authorization', auth).expect(200);

  const coupon = await request(app)
    .post('/api/admin/coupons')
    .set('Authorization', auth)
    .send({ code: 'TESTADMIN', discountType: 'fixed', discountValue: 100, expiresAt: '2030-01-01T00:00:00.000Z' })
    .expect(201);
  await request(app).put(`/api/admin/coupons/${coupon.body.coupon._id}`).set('Authorization', auth).send({ discountValue: 150 }).expect(200);
  await request(app).delete(`/api/admin/coupons/${coupon.body.coupon._id}`).set('Authorization', auth).expect(200);
});
