# Diamonday — Local Setup

Diamonday is a React 19 + Vite + Express (SSR) jewellery storefront with a MySQL database
(Drizzle ORM), Better Auth login, an admin panel, and Razorpay checkout.

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | **22.22 or newer** | `.npmrc` has `engine-strict=true`, so older Node will refuse to install |
| MySQL | 8.x (or MariaDB 10.6+) | Easiest via Docker (below) |
| Docker Desktop | any recent | Optional — only if you want MySQL in a container |

## Fastest start (Mac)

Double-click **start-local.command** (or run `bash start-local.command` in Terminal).
It checks Node and Docker, starts MySQL, installs packages, loads the catalogue and opens
http://localhost:5173. If macOS blocks it the first time, right-click the file → Open.

## Quick start (5 commands)

```bash
# 1. Start MySQL (skip if you have MySQL installed already — see "Own MySQL" below)
docker compose up -d

# 2. Install dependencies
npm install

# 3. Create your .env (already included in this folder with a generated secret;
#    only needed if .env is missing)
cp env.example .env

# 4. Create tables + load the product catalog (16 categories, 22 products)
npm run db:setup

# 5. Run the app
npm run dev
```

Open **http://localhost:5173**.

## Becoming an admin

1. Sign up at http://localhost:5173/signup
2. Run: `npm run make-admin -- your@email.com`
3. Log out and back in, then open http://localhost:5173/admin

## Using your own MySQL (no Docker)

Create a database and user, then edit `DATABASE_URL` in `.env`:

```sql
CREATE DATABASE diamonday CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'diamonday'@'localhost' IDENTIFIED BY 'diamonday_pass';
GRANT ALL ON diamonday.* TO 'diamonday'@'localhost';
```

For a cloud database that requires TLS, set `DB_SSL=true`.

## Payments (Razorpay)

Browsing, cart, accounts and admin work without keys. To test checkout, add your Razorpay
**test** keys to `.env` (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) and restart `npm run dev`.

How checkout is secured (see `src/server/services/checkout.service.ts`):

- The browser only sends **what** is wanted (product, purity, size, quantity, coupon code).
  The **server** works out prices, coupon discount, shipping, GST and the total, and that
  exact amount is what Razorpay charges.
- Prices are **GST-inclusive**. Checkout never adds GST on top; it only shows how much is included.
- After payment, `/api/checkout/verify` needs both Razorpay's signature **and** a server-signed
  token tied to that Razorpay order. The order is written from the token, never from browser data,
  and replaying the same payment returns the same order.
- Shipping rules (free from ₹5,000, otherwise ₹199) live in `src/lib/checkout-config.ts`.
- Not built yet: a Razorpay **webhook**. If a customer pays and closes the tab before the
  confirmation step runs, no order is created. Add a webhook before taking real payments.

## All scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload — frontend, `/api`, and DB on port 5173 |
| `npm run db:check` | Tests the database connection from `.env` |
| `npm run db:push` | Syncs tables to `src/server/db/schema.ts` (run after schema edits) |
| `npm run db:seed` | Loads categories and products (safe to re-run) |
| `npm run db:setup` | check + push + seed in one go |
| `npm run make-admin -- <email>` | Gives a user admin access |
| `npm run build` | Production build into `dist/` |
| `npm start` | Runs the production build on port 3000 (`PORT=8080 npm start` to change) |
| `npm test` / `npm run lint` | Tests / linting |

## Troubleshooting

- **`Database is not configured`** — `.env` is missing or has no `DATABASE_URL`. Run `cp env.example .env`.
- **`Could not connect` / `ECONNREFUSED`** — MySQL isn't running. `docker compose ps` should show it healthy; the first start can take ~20 seconds.
- **Port 3306 already in use** — you already have MySQL running locally. Either stop it, or change the left side of `"3306:3306"` in `docker-compose.yml` (e.g. `"3307:3306"`) and update the port in `DATABASE_URL`.
- **`npm install` fails with an engine error** — upgrade Node to 22.22+ (`nvm install 22`).
- **Gold rates show `"source":"fallback"`** — the live rate feed couldn't be reached; the site uses built-in fallback rates. Not an error.
- **Never put `NODE_ENV=development` in `.env`** — Vite honours it and `npm run build` silently produces a non-production bundle that won't start.

## Review fixes (checkout & security)

On top of the local-setup changes below, the project was reviewed and these were fixed:

- **Server-priced checkout** (see Payments above): a customer can no longer pay ₹1 for an expensive order.
- **Order numbers** are now unguessable (`DM` + date + 8 random characters). Old-format numbers
  are only visible to the order's owner or an admin, and phone numbers are masked for guests.
- **Rate limits** on checkout (60/min), coupon attempts (10/min), order lookup (30/min), pricing (120/min).
- **API errors** no longer leak database or internal text to the browser.
- **Admin pricing** only accepts known settings with sane numbers (a typo could price jewellery at ₹0).
- **Sitemap** no longer lists `/cart`, `/checkout`, `/login`, `/signup`, `/account`, `/admin` and now lists every active product.
- **Cart, checkout and product page agree** on price, shipping and GST.
- **Custom domain login**: set `BETTER_AUTH_TRUSTED_ORIGINS` (see `env.example`).
- **Tests**: `npm test` (41 tests, including the payment-tampering scenarios). `npm run lint` has 0 errors.

## What was changed from the original export

The project was exported from GoDaddy Airo, which injects database credentials from a hosted
config file. To run locally:

- `src/server/db/config.ts` — reads `DATABASE_URL` / `DB_*` from `.env` first (falls back to the Airo config file); SSL is now optional
- `src/server/db/client.ts`, `drizzle.config.ts` — respect the SSL setting
- `vite.config.ts` — loads all `.env` values (not just `VITE_*`) for server code in dev, so auth/Razorpay secrets work
- `package.json` — added `start`, `db:*` and `make-admin` scripts; `package-lock.json` re-synced (it was out of date)
- Added `docker-compose.yml`, `.env`, `env.example`, `scripts/check-db.ts`, `scripts/make-admin.ts`, this file
