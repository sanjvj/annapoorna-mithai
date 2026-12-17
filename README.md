# Annapoorna Mithai — D2C E-Commerce & Gifting Storefront

Headless D2C e-commerce storefront for **Annapoorna Mithai** (handmade sweets, savouries, healthy snacks, and festive gifting from Madurai), built with **TanStack Start**, **React 19**, **Shopify Storefront & Admin APIs**, **Razorpay**, and **Supabase**.

---

## Key Features

- **Headless Shopify Storefront (`/`, `/shop`, `/shop/$category`, `/product/$slug`)**
  - Live product catalog, weight/piece variants, dietary & health grade metadata (`nutrition.health_grade`, `diet.type`), and nutrition label detection synced via Shopify Storefront GraphQL (`2025-07`).
  - Optimistic cart state persisted in `localStorage` and synchronized with Shopify Storefront Cart (`cartCreate`, `cartLinesAdd`, `cartLinesUpdate`, `cartLinesRemove`).
- **Standard & Bulk Checkout (`/checkout`, `/bulk-order`, `/return-gifts`)**
  - Live shipping rate lookup via Shopify carrier rates (`withCarrierRates: true`) with flat-rate fallback.
  - Return-gift pack builder (`return-gift` tagged products, minimum 20 packs) and bulk order Razorpay checkout.
  - Razorpay Checkout integration with server-side HMAC-SHA256 signature verification, Razorpay Order/Payment verification, and Shopify Admin order creation (`src/lib/checkout-payment.functions.ts`, `src/lib/bulk-order.functions.ts`).
- **Multi-Recipient Split Gifting (`/send-as-gifts`)**
  - 3-step gifting wizard (`Step1Recipients`, `Step2Assign` using `@dnd-kit/core` drag-and-drop + mobile sheet, `Step3Review`) allowing shoppers to route cart items to multiple recipient addresses under a single Razorpay checkout.
  - `fulfillGiftOrders` (`src/lib/gift-payment.functions.ts`) creates one Shopify order per recipient tagged with a shared `batchId`.
- **Customer Account, Loyalty & Personalization (`/auth`, `/account/*`)**
  - Email/password and Google OAuth authentication via Supabase Auth + Lovable Cloud Auth.
  - Protected account portal covering saved addresses, gift recipients, occasion reminders, taste & dietary preferences, reorder reminders, product reviews, referrals, badges, and an atomic PostgreSQL loyalty ledger (`apply_loyalty_transaction` RPC).
- **Corporate Gifting (`/corporate`)**
  - Zod-validated corporate inquiry submission persisted to `corporate_inquiries` in Supabase.
- **In-House Admin Dashboard (`/admin`)**
  - Order management, Razorpay refund server function (`src/lib/refund.functions.ts`), tracking number updates, CSV export, coupon management, delivery zone configuration, abandoned-cart view, and customer LTV segmentation.
  - *Note:* Admin portal order/coupon/zone/abandoned-cart stores (`src/lib/order-store.ts`, `src/lib/admin-store.ts`) currently persist in browser `localStorage` rather than PostgreSQL.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework & Routing | TanStack Start, TanStack Router, React 19, Vite 8, Nitro |
| Data Fetching & Forms | TanStack Query v5, Zod |
| UI & Styling | Tailwind CSS v4, Radix UI, Lucide Icons, `@dnd-kit/core`, Sonner |
| Commerce Backend | Shopify Storefront GraphQL API & Shopify Admin REST API (`2025-07`) |
| Payments | Razorpay Checkout & Orders / Payments / Refunds REST API |
| Auth & Database | Supabase Auth & PostgreSQL (15 tables with Row-Level Security & PL/pgSQL RPCs) |
| PWA & Analytics | `vite-plugin-pwa` (Workbox), Firebase Analytics |

---

## Architecture Overview

```text
Browser (React 19 + TanStack Router/Query + CartContext)
  ├── Direct Calls ──► Shopify Storefront GraphQL (Catalog, Cart, Shipping Rates)
  ├── Direct Calls ──► Razorpay Checkout Modal (checkout.js)
  ├── Direct Calls ──► Supabase Auth & RLS Queries
  └── RPC (with Bearer JWT via attachSupabaseAuth)
        │
        ▼
TanStack Start Server (src/server.ts / src/start.ts)
  ├── Payment & Refund ServerFns (Zod-validated) ──► Razorpay REST + Shopify Admin REST
  └── Account / Loyalty / Reviews ServerFns (requireSupabaseAuth) ──► Supabase (User RLS / Service Role)
```

---

## Project Structure

```text
├── src/
│   ├── components/         # UI components, checkout widgets, gift-routing wizard, reviews
│   ├── context/            # CartContext (localStorage + Shopify Storefront Cart sync)
│   ├── hooks/              # useAuth, useCheckout, useGiftRouting, useProducts, useRecipients
│   ├── integrations/       # Supabase client/server/middleware & Lovable OAuth wrapper
│   ├── lib/                # TanStack Start *.functions.ts RPCs, Shopify client, local stores
│   ├── pages/              # Storefront, Checkout, BulkOrder, ReturnGifts, SendAsGifts, Admin
│   ├── routes/             # TanStack Router file-based routes & _authenticated guard
│   ├── server.ts           # SSR server entry with error normalization
│   └── start.ts            # Global middleware registration (attachSupabaseAuth, errorMiddleware)
├── supabase/
│   ├── migrations/         # 13 PostgreSQL schema, RLS, trigger, and RPC migrations
│   └── functions/          # Legacy/parallel Deno Edge Functions
├── scripts/
│   └── prepare-firebase.py # Static HTML entrypoint generator for Firebase Hosting
├── .env.example            # Required environment variable template
└── vite.config.ts          # TanStack Start + Nitro + Workbox PWA configuration
```

---

## Local Development

### Prerequisites
- Node.js 20+
- A Supabase project (with migrations in `supabase/migrations/` applied)
- Shopify Storefront & Admin API credentials
- Razorpay Key ID & Key Secret

### Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

   Required variables:
   - `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `VITE_RAZORPAY_KEY_ID`
   - `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_ADMIN_TOKEN`

3. **Run the development server:**
   ```bash
   npm run dev
   ```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite + TanStack Start development server |
| `npm run build` | Build client & Nitro server output to `.output/` |
| `npm run preview` | Preview the production build locally |
| `npx tsc --noEmit` | Run TypeScript typechecking (`strict: true`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run format` | Format codebase with Prettier |

---

## Deployment Notes

`vite.config.ts` uses `@lovable.dev/vite-tanstack-config`, which builds a full-stack Nitro bundle (`.output/server/wrangler.json` for Cloudflare Workers by default) so `createServerFn` server RPCs execute on the server. When deploying to Cloudflare Workers or another server-capable runtime (such as Vercel with the Nitro Vercel preset), configure all variables from `.env.example` in your host's environment/secret manager.
