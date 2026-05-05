# Pokevendor Dashboard

An internal analytics and operations dashboard for Pokevendor. Syncs with BigCommerce for live data, tracks sales/customers/inventory/fulfillment/community health, and includes an AI analyst powered by Claude.

## What It Does

**The problem:** Pokevendor needs visibility into what's selling, who's buying, what's running low, what's stuck in fulfillment, and how healthy the community is — all in one place.

**The solution:** A six-page dashboard that pulls from BigCommerce, stores everything in SQLite, and surfaces actionable metrics with charts, alerts, and an AI chat interface.

## Pages

| Page | What It Shows |
|------|---------------|
| **Sales Overview** (`/`) | Revenue trends, top products, payment methods, order status funnel, coupon impact |
| **Top Customers** (`/customers`) | Top 15 spenders, new vs returning, repeat rate, acquisition trends, geographic breakdown |
| **Inventory Health** (`/inventory`) | Stock levels, low stock alerts, sell-through rates, margin analysis, inventory value |
| **Fulfillment** (`/fulfillment`) | Order status funnel, pickup queue, no-show rates, avg fulfillment time, shipping costs |
| **Community Health** (`/community`) | Churn rate, repeat participation, first-to-second purchase gap, revenue concentration risk, event participation |
| **AI Analyst** (`/chat`) | Chat with Claude using live database context — ask questions, get insights |

## KPI Cards (Global)

Six headline metrics shown across the dashboard:
- **Total Revenue** — all completed orders
- **ARPU** — average revenue per unique customer
- **MRPU** — monthly revenue per unique customer
- **New Customers (7d)** — first-time buyers in the last week
- **WAC** — weekly active customers (unique buyers in last 7 days)
- **Retention (14d)** — active customers in last 14 days vs all-time

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | SQLite + better-sqlite3 |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
| AI | Anthropic SDK (Claude Sonnet 4.5) |
| External API | BigCommerce V2/V3 REST APIs |
| Deployment | Docker + Fly.io |

## Database Schema

| Table | Purpose |
|-------|---------|
| `customers` | Profiles synced from BigCommerce (name, email, phone, location) |
| `products` | Catalog with price, cost, inventory level, total sold |
| `orders` | Transactions with status, totals, payment method, shipping info |
| `order_items` | Line items linking orders to products (quantity, price, cost) |
| `shipments` | Fulfillment tracking (tracking number, provider, shipping cost) |
| `events` | Marketing events — drops, tabling, promos (with dates and notes) |
| `sync_log` | Tracks when each entity was last synced from BigCommerce |

## BigCommerce Sync

- Pulls products, customers, orders, line items, and shipments from the BC API
- Paginated fetches across V2 and V3 endpoints
- INSERT OR REPLACE to keep local SQLite in sync
- **Auto-sync:** runs on Thursdays if 6+ days since last sync
- **Seed fallback:** if no BC credentials, generates realistic synthetic data (120 customers, 25 products, 450 orders)

## Key Business Logic

- **Revenue** counts orders with completed/shipped/fulfillment statuses only
- **Low stock** flags products where `inventory_level ≤ inventory_warning_level`
- **No-show rate** = pickup orders waiting 48+ hours / total pickup orders
- **Churn** = customers active in prior 90d who dropped off, calculated monthly
- **Revenue concentration** = top 3 SKUs flagged as risk if they account for >40% of total revenue
- **Event participation** = unique buyers within ±2 days of an event / active base in prior 90 days

## Project Structure

```
src/
  app/
    page.tsx                → Sales Overview
    login/                  → Token auth
    customers/              → Top Customers
    inventory/              → Inventory Health
    fulfillment/            → Fulfillment Ops
    community/              → Community Health
    chat/                   → AI Analyst
    api/
      login/route.ts        → Auth endpoint
      kpi/route.ts          → KPI metrics
      sales/route.ts        → Sales data
      customers/route.ts    → Customer analytics
      inventory/route.ts    → Stock & margins
      fulfillment/route.ts  → Order fulfillment
      community/route.ts    → Community metrics
      events/route.ts       → Event CRUD
      chat/route.ts         → Claude AI chat
      sync/route.ts         → BigCommerce sync
  components/
    DashboardShell.tsx      → Layout wrapper
    Sidebar.tsx             → Navigation
    KpiCards.tsx            → 6 metric cards
  lib/
    db.ts                   → SQLite connection + schema
    auth.ts                 → Token validation
    bigcommerce.ts          → BC API sync
    seed.ts                 → Synthetic data generator
  middleware.ts             → Auth middleware
pokevendor.db               → SQLite database (dev)
fly.toml                    → Fly.io deployment config
```

## Auth

Simple token-based. Validates against `DASHBOARD_TOKEN` env var, sets an httpOnly cookie with 30-day expiry. The `/api/kpi` endpoint is open (health check), everything else requires auth.

## Running Locally

```bash
npm install
npm run dev
```

Requires a `.env.local` with:
- `DASHBOARD_TOKEN` — Login token (default: `pokevendor-internal-2026`)
- `BIGCOMMERCE_STORE_HASH` — BC store hash (optional — falls back to seed data)
- `BIGCOMMERCE_ACCESS_TOKEN` — BC API token (optional)
- `ANTHROPIC_API_KEY` — For the AI analyst chat (optional)
