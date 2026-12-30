# Glowora — Luxury Beauty E-Commerce

A full-stack beauty storefront and admin console built with React, Vite, Tailwind CSS, Node/Express, MongoDB (Mongoose), JWT authentication, Cloudinary image uploads and Razorpay (test mode) payments with server-side signature verification.

## Features

**Storefront**
- Responsive luxury UI in Soft Blush Pink (`#F8E7E9`), Deep Burgundy (`#7B263A`), Rose Pink (`#D9A5A8`), Rose Gold (`#D4AF72`) and Warm White (`#FFFDFB`), with Playfair Display + Plus Jakarta Sans typography, subtle animations and Lucide icons.
- Homepage: announcement bar (free delivery above ₹999), navbar with live search, hero slider, category grid, best sellers, new arrivals, trending products, offers/coupons, featured reviews, newsletter signup, Instagram gallery and footer.
- 10 categories: Makeup, Skincare, Haircare, Fragrances, Bath & Body, Beauty Tools, Lipsticks, Face Creams, Sunscreens, Serums.
- Product detail: image gallery, brand, MRP/selling price/discount %, stock, ratings & verified reviews, Add to Cart, Wishlist, Buy Now, ingredients & usage directions, related products.
- Shop page: filters by category, brand, price range, minimum rating and in-stock availability; sorting by price (low/high), newest, best selling and top rated; pagination and search.
- Cart & wishlist: guest support via `localStorage` that automatically merges into the user's server cart/wishlist on login; quantity updates, coupon application, delivery charges and totals.
- Auth: register, login, logout, forgot/reset password, JWT in `Authorization` header, profile editing, saved addresses and order history.
- Checkout: saved/new shipping address, order summary, coupon, COD and Razorpay test checkout, order confirmation, order tracking timeline and cancellation.
- Server-side Razorpay HMAC-SHA256 signature verification, atomic-ish inventory decrement and cart clear, plus stock restoration on cancellation.

**Admin Console (`/admin`)**
- Dashboard analytics: sales, orders, customers, products, revenue chart, order status chart, low-stock alerts, top-selling products and recent orders.
- Product CRUD with Cloudinary image upload (or direct image URLs), pricing, stock, merchandising flags and status.
- Category, coupon, banner and review management.
- Order management: inspect items/payment/shipping/tracking, update order status and payment status, cancel and restore stock.
- Customer management and newsletter subscriber list with CSV export.

## Project Structure

```
beauty-bliss/
├── backend/
│   ├── config/          env, database, cloudinary, razorpay
│   ├── controllers/     MVC controllers
│   ├── middleware/      auth, role authorization, validation, error handler, rate limits
│   ├── models/          10 Mongoose models
│   ├── routes/          public & admin REST routes
│   ├── seeders/         sample data + idempotent seed script
│   ├── scripts/         dev-memory.js (in-memory MongoDB runner)
│   ├── utils/           pricing, cart/order helpers, uploads, tokens, email
│   └── server.js        entry point
└── frontend/
    └── src/
        ├── components/  common, layout, home, product, admin
        ├── context/     Auth, Cart, Wishlist providers
        ├── layouts/     MainLayout, AdminLayout
        ├── pages/       storefront pages
        ├── pages/admin/ admin console pages
        ├── services/    axios API client + service modules
        └── utils/       formatting helpers
```

## Quick Start (No MongoDB Installation Required)

Requirements: Node.js 18+ and npm.

```bash
cd beauty-bliss/backend
cp .env.example .env
# Set JWT_SECRET to a long random string in backend/.env
npm install
npm run dev:memory       # starts in-memory MongoDB, auto-seeds data, runs API on :5001
```

In a second terminal:

```bash
cd beauty-bliss/frontend
cp .env.example .env
npm install
npm run dev              # Vite dev server on :5173 (proxies /api to :5001)
```

Open **http://localhost:5173**.

> `npm run dev:memory` uses data in memory; restarting the server resets the sample data. For persistent data, run a real MongoDB instance and use `npm run seed` + `npm run dev` instead.

## Standard MongoDB Setup

1. Start MongoDB locally or create a free cluster on MongoDB Atlas and copy the connection URI.
2. Configure `backend/.env`:
   - `MONGO_URI=mongodb://127.0.0.1:27017/beauty-bliss` (or your Atlas URI)
   - `JWT_SECRET=<long random secret>`
   - `CLIENT_URL=http://localhost:5173`
3. Run `npm run seed` to load 10 categories, 34 products, 4 coupons, 3 banners, 14 reviews, demo users and sample orders. Use `node seeders/seed.js --force` to clear and reseed.
4. Run `npm run dev` in `backend/`, then `npm run dev` in `frontend/`.

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@glowora.in` | `Admin@1234` |
| Customer | `priya@example.com` | `User@1234` |

Additional demo customers (`ananya@example.com`, `kavya@example.com`, `meera@example.com`, `riya@example.com`) use `User@1234`.

Sample coupons: `BLISS10` (10% off above ₹499, max ₹500), `GLOW20` (20% off above ₹1,499, max ₹600), `ROSE200` (₹200 off above ₹1,199), `WELCOME150` (₹150 off above ₹799).

## Optional Integrations

- **Cloudinary**: set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` in `backend/.env` to enable admin image uploads. If unset, uploads fall back to the provided image URLs so the app still works.
- **Razorpay (test mode)**: set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env`. The publishable key is served safely from `GET /api/payments/config`; the secret never reaches the browser. Without keys, COD checkout works normally and the UI clearly indicates Razorpay is not configured.
- **Google Sign-In**: create an OAuth 2.0 **Web application** client in Google Cloud Console → APIs & Services → Credentials. Add `http://localhost:5001/auth/google/callback` to **Authorized redirect URIs** (and `http://localhost:5173` to **Authorized JavaScript origins** if using the embedded GSI button). Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (server-side only; PKCE is used when omitted) and `GOOGLE_CALLBACK_URL` in `backend/.env`. The app uses the OAuth redirect flow with `state` + PKCE validation, verifies the Google ID token server-side, links existing accounts by verified email, and creates cart/wishlist records for new Google users. If the OAuth consent screen is in *Testing*, add your Google account under **Test users**.
- **Email (SMTP)**: set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` to send password reset emails. In development, the reset token is also returned by `POST /api/auth/forgot-password` for easy testing.

No API keys are stored in frontend code or `frontend/.env`; only `VITE_API_URL` and the optional `VITE_API_PROXY` are used.

## API Overview

Auth: `/api/auth/register`, `/login`, `/logout`, `/me`, `/forgot-password`, `/reset-password/:token`, `/change-password`, `/google/config`, `/google/start`, `/google/callback`, `/google` (ID token); `/auth/google`, `/auth/google/callback` at the backend root
Catalog: `/api/products`, `/api/products/:slug`, `/api/products/by-ids`, `/api/filter-meta`, `/api/categories`, `/api/banners`, `/api/reviews/featured`, `/api/reviews/product/:productId`, `/api/coupons/public`, `/api/coupons/validate`, `/api/payments/config`
User: `/api/users/profile`, `/api/users/addresses`, `/api/users/orders`, `/api/cart`, `/api/wishlist`, `/api/orders`, `/api/orders/track`
Admin (`/api/admin`, admin JWT required): `/dashboard`, `/products`, `/upload`, `/categories`, `/orders`, `/customers`, `/coupons`, `/banners`, `/reviews`, `/subscribers`

## Production Notes

- Set `NODE_ENV=production`, a strong `JWT_SECRET`, a real `MONGO_URI`, and HTTPS-compatible `CLIENT_URL`.
- Use live Razorpay keys only after verifying webhooks/signature flow in test mode.
- `npm run build` in `frontend/` produces static assets in `frontend/dist/` that can be served by any static host, with `/api` routed to the backend.
