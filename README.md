# VELMAX

VELMAX is a full-stack premium electronics storefront with a real PostgreSQL database, database-backed sessions, server-side cart/checkout logic, verified payments, customer accounts, order tracking, and a secure admin console.

Nothing in this project is a frontend-only mock: prices, stock, coupons, order totals, order status, search results, and permissions are computed and persisted on the server.

---

## Features

- **Storefront:** home, shop, 7 category collections, new arrivals, best sellers, product detail pages, live search with suggestions and DB-backed search history, wishlist, cart, checkout.
- **Catalog:** 36 seeded products across 7 categories and 25 brands, variants, specs, image galleries, reviews, related products, recently viewed, facets, filters, sorting, and pagination.
- **Accounts:** signup with phone and terms consent, login with remember-me, email verification, password reset, logout, profile, addresses, order history, tracking, cancellation/return requests, printable invoices.
- **Cart & checkout:** guest carts merge into the user cart on login, server-side stock checks, authoritative totals, coupons, shipping/tax settings, Cash on Delivery, Razorpay, and Stripe.
- **Payments:** gateway signature checks, server-side payment verification, raw-body webhooks, idempotent paid-state transitions, and no simulated success.
- **Admin:** password-protected `/admin` area with analytics, product/editor/inventory management, orders and payment reconciliation, customers, coupons, banners, review moderation, newsletter, settings, and audit log.
- **Security:** bcrypt hashing, HMAC-hashed session tokens in httpOnly cookies, role checks on every admin route/API, rate limits on auth endpoints, safe redirects, and Zod input validation.

---

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 App Router, React 18, TypeScript |
| Styling | Tailwind CSS, Framer Motion, Lucide icons |
| Database | PostgreSQL with Prisma 5 and checked-in migrations |
| Auth | Custom DB-backed sessions (Auth.js-compatible equivalent), bcryptjs |
| Payments | Razorpay, Stripe |
| Email | Resend |
| Images | Cloudinary (optional) or pasted image URLs |
| Tests | Vitest plus a curl-based end-to-end smoke suite |

---

## Requirements

- Node.js 20 LTS (Node 18.17+ also works)
- npm
- PostgreSQL 14+

---

## Local setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set at minimum:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/velmax?schema=public"
SESSION_SECRET="a-long-random-value-generated-with-openssl-rand-base64-48"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

Then prepare the database and start the app:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Open <http://localhost:3000>.

`db:seed` is idempotent and upserts the catalogue, admin, demo customer, coupons, banner, and store settings.

### Seeded development credentials

| Account | Email | Password |
| --- | --- | --- |
| Admin | `admin@velmax.local` | `VelmaxAdmin@2026!` |
| Customer | `demo@velmax.local` | `Customer@123` |

The admin email/password can be overridden with `ADMIN_EMAIL` and `ADMIN_PASSWORD` before seeding. These are development placeholders — change them and `SESSION_SECRET` before any real deployment.

Seed coupons: `VELMAX10`, `WELCOME500`, `AUDIO15`.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma. |
| `SESSION_SECRET` | Yes in production | HMAC key for session tokens. Generate with `openssl rand -base64 48`. Rotating it signs out existing users. |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | Public origin used in Stripe redirects and absolute links. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seed only | Bootstrap admin created by `npm run db:seed`. |
| `RESEND_API_KEY`, `EMAIL_FROM` | For real email | Verification and password-reset emails. Without these, dev mode returns one-time tokens in API responses; production requires email to be configured. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | For Razorpay | Client key, server secret, and webhook HMAC secret. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | For Stripe | Server key, webhook secret, and publishable browser key. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional | Signed admin image uploads. Without these, paste image URLs in the product editor. |

Only variables prefixed with `NEXT_PUBLIC_` are sent to the browser; never put secrets behind that prefix.

### Behaviour when integrations are not configured

- Razorpay/Stripe checkout returns an explicit `503` instead of pretending a payment succeeded.
- COD works when enabled in **Admin → Settings → Shipping** (enabled by default in the seed).
- Resend is optional locally; production verification/reset flows require it.
- Cloudinary upload returns `503`; direct image URLs still work.
- Seeded product photography uses curated Unsplash URLs. Replace them with licensed official product media before launch.

---

## Pages

**Storefront:** `/`, `/shop`, `/shop/[category]`, `/new-arrivals`, `/best-sellers`, `/product/[slug]`, `/search`, `/wishlist`, `/cart`, `/checkout`.

**Auth:** `/auth/login`, `/auth/signup`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`.

**Account:** `/account`, `/account/orders`, `/account/orders/[id]`.

**Support:** `/contact`, `/about`, `/faq`, `/privacy`, `/terms`, `/returns`, `/shipping`.

**Admin:** `/admin`, `/admin/products`, `/admin/orders`, `/admin/orders/[id]`, `/admin/customers`, `/admin/coupons`, `/admin/banners`, `/admin/reviews`, `/admin/newsletter`, `/admin/settings`, `/admin/logs`.

`/account`, `/checkout`, `/wishlist`, and `/admin` are protected by middleware; server-side guards re-check the session and role on every protected API route.

---

## Payments and webhooks

All amounts are recomputed from the database at order creation. The browser never submits prices or totals.

### Razorpay

Configure the three Razorpay variables and register this webhook:

```text
https://your-domain.example/api/payments/razorpay/webhook
```

Subscribe to `payment.captured` and `order.paid`, and use the same value for `RAZORPAY_WEBHOOK_SECRET` that Razorpay uses to sign payloads. The client also posts the payment ID and signature to `/api/payments/razorpay/verify`; the server verifies the HMAC and re-fetches the payment from Razorpay before marking an order paid.

### Stripe

Configure the three Stripe variables and register this webhook:

```text
https://your-domain.example/api/payments/stripe/webhook
```

Subscribe to `checkout.session.completed`. The webhook verifies the `stripe-signature` header against `STRIPE_WEBHOOK_SECRET` before confirming payment.

Webhook handlers are idempotent: repeated deliveries do not duplicate orders, stock changes, or audit entries.

---

## Database and migrations

Prisma schema: `prisma/schema.prisma`
Migrations: `prisma/migrations/`
Seed: `prisma/seed.ts`

Common commands:

```bash
npm run db:generate   # regenerate Prisma client after schema changes
npm run db:migrate    # development migrations
npm run db:deploy     # apply committed migrations in production
npm run db:seed       # upsert demo catalogue and accounts
npm run db:reset      # recreate the database and re-run seed
```

---

## Testing

The test suite needs a reachable database with migrations applied and seed data loaded.

```bash
npm run typecheck     # TypeScript, no emit
npm test              # Vitest unit + database integration tests
npm run build         # production build
```

Vitest covers validation, hashing, role checks, payment signature verification, DB-backed search/filters/facets, cart calculations, coupons, atomic order creation with stock decrement, idempotent payment marking, and cancellation.

With the app running, exercise the real HTTP flows end to end:

```bash
npm run dev
npm run test:smoke
```

Or target another deployment:

```bash
BASE_URL=https://your-domain.example npm run test:smoke
```

The smoke suite checks public pages, catalogue APIs, signup/verification/reset/login/logout, wishlist, cart, coupons, checkout quotes, unconfigured payment rejection, COD orders, invoices, tracking, cancellation, admin authorization on every admin page/API, product create/update/delete, and inventory sync. It assumes the seeded admin credentials unless `ADMIN_EMAIL`/`ADMIN_PASSWORD` are provided. It creates temporary user/order records and removes the temporary product it creates.

---

## Production deployment

1. Provision PostgreSQL and set a strong `DATABASE_URL`.
2. Set `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, and all payment/email secrets. Never deploy with seed passwords.
3. Install and build:

   ```bash
   npm ci
   npm run db:deploy
   npm run build
   npm start
   ```

4. Serve over HTTPS behind a reverse proxy; session cookies are `secure` when `NODE_ENV=production`.
5. Register Razorpay/Stripe webhooks using the exact secrets configured in `.env`.
6. Replace placeholder product imagery and update store settings in **Admin → Settings**.
7. Run `npm test` and `BASE_URL=https://your-domain.example npm run test:smoke` against the deployment after DNS/TLS is ready.

---

## Static HTML/CSS preview

If you need literal HTML and CSS files, `public/index.html` and `public/styles.css` provide a standalone VELMAX landing-page preview:

```bash
npm run dev
# open http://localhost:3000/index.html
```

You can also open `public/index.html` directly in a browser. It uses no JavaScript or build step. The full dynamic storefront remains the Next.js app at `/`.

---

## Repository notes

- `.env.example` contains placeholders only. `.env` is gitignored and must never be committed.
- All API routes are dynamic so catalogue, cart, and admin data are never stale from build-time prerendering.
- Admin activity is written to `AdminActivityLog` for product, order, customer, coupon, banner, and review changes.
