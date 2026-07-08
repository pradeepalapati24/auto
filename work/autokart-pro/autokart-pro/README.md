# AutoKart Pro — Shop Management System

A production foundation for the AutoKart Pro spec: inventory, billing/POS, and
dashboard analytics for automobile accessory shops. Built full-stack so it's
ready to connect to a real database and deploy.

## Stack

- **Next.js 16** (App Router, TypeScript) — frontend + backend in one app
- **MongoDB Atlas** via Mongoose — database
- **JWT in an httpOnly cookie** — authentication (role-based: owner / manager / employee / cashier)
- **Tailwind CSS** — styling, using the design tokens from the brief (white/soft grey, blue accent, green/red/orange reserved for success/error/warning)
- Deploys cleanly to **Vercel**

We deliberately did *not* use `next-themes` for dark mode — it's unmaintained
and has open React 19 bugs — so there's a small hand-rolled theme provider
instead (`src/components/ThemeProvider.tsx`).

## What's actually working right now

- **Auth**: sign up (creates a shop + owner account), log in, log out, session cookie, protected routes via `proxy.ts` (Next 16's renamed middleware)
- **Dashboard**: live stats (today/month sales & profit, product/customer counts, pending payments, inventory value, low/out-of-stock counts), low stock alert list, quick actions
- **Products**: grid view, search (debounced), add/edit/delete, category field
- **Billing (POS)**: product search → cart → customer details → payment method → **creates the bill AND atomically deducts stock**, logs every stock movement, upserts the customer record with pending balance + reward points
- **Data models**: User/Shop, Product, Category, Customer, Bill, StockMovement — these already cover most of the spec's field lists (SKU, barcode, GST, warranty, vehicle compatibility, etc.)

## What's scaffolded as data/API but has no UI page yet

Suppliers, Purchase Orders, Reports/exports, Settings, role/permission
enforcement in the UI, notifications, offline sync. The **patterns are all
established** — Suppliers and Customers, for example, are structurally
identical to build.

## Local setup

```bash
npm install
cp .env.example .env.local
# edit .env.local with your MongoDB Atlas URI and a random JWT secret
npm run dev
```

Get a free MongoDB Atlas cluster at https://cloud.mongodb.com — free tier is
plenty for a single shop.

Generate a JWT secret:
```bash
openssl rand -base64 48
```

## Deploying to Vercel

1. Push this folder to a GitHub repo
2. Import it at https://vercel.com/new
3. Add the two env vars (`MONGODB_URI`, `JWT_SECRET`) in Vercel's project settings
4. Deploy — Vercel builds Next.js automatically, no extra config needed

## Recommended next steps, in order

1. **Suppliers + Purchase Orders** — copy the Customer model/API pattern; purchase receiving should `$inc` stock the same way billing decrements it
2. **Reports page** — the stats aggregation logic in `/api/dashboard/stats` is the template; add date-range params and CSV export (`papaparse` or similar)
3. **Role permission checks in the UI** — `hasRole()` already exists in `lib/auth.ts`, just needs wiring into page-level guards
4. **Image uploads** — Cloudinary is the natural fit (free tier, direct browser upload, already referenced in `next.config.js` remote patterns)
5. **Notifications** — a `Notification` model + a small polling or cron job for low-stock checks

## Why full stack, not a mockup

Every button on the Billing page is wired to a real database. Creating a bill
really does check stock, really does deduct it, really does create a
`StockMovement` audit row. This is the part of the system where a bug costs
real money (overselling, wrong stock counts), so it's the part built solid
first — the remaining pages (Suppliers, Reports, Settings) are lower-risk and
faster to add once you're comfortable with the codebase.
