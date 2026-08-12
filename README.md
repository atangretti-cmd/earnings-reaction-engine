# Earnings Reaction Engine

A full-stack historical earnings-event analytics platform. It analyzes how stocks have
historically reacted to EPS surprises, revenue surprises, and management guidance changes —
by sector, industry, market cap, and earnings timing — and lets you build and backtest
rules-based earnings strategies against the dataset.

> **This is a historical research tool, not a prediction engine or investment recommendation.**
> All data shipped with this repository is **synthetic demo data**, clearly labeled as such
> throughout the app — it is not real historical market data. See [Data & Methodology](#data--methodology).

## Features

- **Dashboard** — aggregate statistics (average/median returns, win rates, EPS/revenue
  surprise averages) with 8 charts: surprise-vs-return scatter plots, return-by-guidance,
  return distribution histogram, average cumulative post-earnings return, and returns by sector.
- **Reaction Analyzer** — build a historical condition (sector, EPS/revenue surprise
  thresholds, guidance, market cap) and instantly see win rates, percentile distributions,
  and an interactive scatter plot with adjustable axes and color-by grouping.
- **Strategy Builder** — simulate a rules-based earnings strategy across 1/5/20/60-trading-day
  holding periods, with **event-level** performance (per-trade distribution) reported
  separately from **portfolio-level** performance (non-overlapping rebalance buckets,
  compounded equity curve, Sharpe ratio, max drawdown, annualized return).
- **Event Study** — compare average cumulative and benchmark-adjusted returns from Day −5
  to Day +20 between two historical groups (e.g. guidance raised vs. lowered, EPS beat vs. miss).
- **Stock Explorer** — full earnings history, reaction charts, and cumulative performance
  for any company in the dataset.
- **Earnings Database** — sortable, filterable, paginated table of every earnings event,
  with CSV export.
- **Methodology** — the exact formulas, timing rules, and statistical assumptions behind
  every number on the site, including how look-ahead bias is avoided.
- **About** — project background, technology stack, and limitations.

## Screenshots

_Screenshots coming soon — run the app locally (see below) to explore it in the meantime._

## Technology Stack

- [Next.js 16](https://nextjs.org) (App Router) + [React 19](https://react.dev) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [PostgreSQL](https://www.postgresql.org) + [Prisma ORM](https://www.prisma.io)
- [Recharts](https://recharts.org) for all data visualization
- [Zod](https://zod.dev) for runtime input/data validation
- [Vitest](https://vitest.dev) for the financial-logic test suite

## Architecture

```
app/               Routes (Next.js App Router). Pages are async Server Components that
                    read filters from the URL's search params and query the database
                    directly — there is no separate client-side REST layer for internal
                    navigation; filtering/sorting/pagination all flow through the URL,
                    so every view is a shareable, bookmarkable link.
app/api/           A small public JSON API surface (/api/events, /api/export) for
                    programmatic access and CSV export.
lib/analytics/     Pure, dependency-free financial-calculation functions (EPS/revenue
                    surprise, returns, excess returns, Sharpe ratio, max drawdown, event
                    study, event-level vs. portfolio-level strategy performance, trading-
                    calendar timing rules) — unit tested, and reused identically by every
                    page and API route so calculation logic never forks.
lib/db/            The Prisma data-access layer: query builders that turn URL filters into
                    indexed WHERE clauses, and row-to-domain-type mapping.
lib/validation/    Zod schemas used to validate every record before it's written to the
                    database (shared by the seed script and any future ingestion job).
services/          Swappable data-provider interfaces (CompanyProvider, EarningsProvider,
                    PriceProvider, BenchmarkProvider, FundamentalsProvider) plus a demo
                    implementation that generates the synthetic dataset. Swapping to a
                    real data vendor means implementing these interfaces — the analytics
                    and UI layers never change.
prisma/            Schema, migrations, and the seed script.
components/        UI components — chart components (Recharts), filter controls, and
                    layout/shell components.
```

## Local Development

**Prerequisites:** Node.js 20+, and a PostgreSQL database. Any of these work:

- A local Postgres install (native, or via Docker: `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:16`)
- A free [Neon](https://neon.tech) branch (zero local setup — just copy the connection string)

```bash
git clone <your-repo-url>
cd earnings-reaction-engine
npm install

cp .env.example .env
# Edit .env and set DATABASE_URL to your Postgres connection string

npx prisma migrate dev   # creates the schema
npm run db:seed          # seeds ~160 demo earnings events across 20 companies

npm run dev               # http://localhost:3000
```

## Running Tests

```bash
npm test
```

The financial-logic test suite (Vitest) covers EPS/revenue surprise formulas (including
zero and negative EPS-estimate edge cases and missing data), return and excess-return
calculations, win rate/median/percentile statistics, Sharpe ratio, max drawdown,
annualized-return guardrails, event-study cumulative returns, portfolio-level strategy
performance (verifying non-overlapping trades are bucketed rather than double-counted),
and the before-market/after-market earnings-timing resolution rules.

```bash
npm run typecheck   # TypeScript
npm run lint         # ESLint
npm run build        # production build
```

## Environment Variables

Copy `.env.example` to `.env` and fill in the values below.

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string (Prisma format). |
| `DIRECT_URL` | No | Non-pooled connection string, used only for migrations by some providers (e.g. Neon). Leave blank if your provider only gives one URL. |
| `NEXT_PUBLIC_SITE_URL` | No | Public site URL, used to build absolute URLs in `robots.txt`/`sitemap.xml`. |
| `PRICE_DATA_API_KEY` | No (future) | Server-only key for a real historical price-data provider (e.g. Polygon.io, Tiingo). Not required — the app runs fully on demo data without it; no code path reads this yet. |
| `FUNDAMENTALS_API_KEY` | No (future) | Server-only key for a real analyst-estimates provider (e.g. Financial Modeling Prep). Not read by any code path yet. |
| `EARNINGS_CALENDAR_API_KEY` | No (future) | Server-only key for a real earnings-calendar provider. Not read by any code path yet. |

All server-only keys are read exclusively in `services/` on the server and are never
exposed to the browser. The demo-vs-production data-source indicator shown in the UI is
**not** an env var — it's the `ACTIVE_DATA_SOURCE` constant in `lib/dataSource.ts`, so
switching to real data requires a code change rather than a misconfigurable runtime flag.

## Production Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full step-by-step guide (GitHub → managed
Postgres → Vercel → migrate → seed → verify).

In short:

- Push this repo to GitHub, create a managed Postgres database (Neon/Supabase/Vercel
  Postgres), and set `DATABASE_URL` as an environment variable in your Vercel project.
- Connect the GitHub repo to a new Vercel project and deploy.
- Run `npx prisma migrate deploy` and `npm run db:seed` against the production database.

## Data & Methodology

Every earnings event in this dataset is **synthetically generated demo data** — see the
in-app [`/methodology`](http://localhost:3000/methodology) page for the full formulas,
timing rules, and statistical assumptions. A few of the key design decisions that keep the
calculations honest:

- **Day 0 resolution:** for after-market earnings, Day 0 is the *next* trading day (the
  release happens after that day's close); for before-market earnings, Day 0 is the
  earnings date itself. This prevents using a closing price that predates the release as
  if it were already public.
- **Entry price = Day 0 open, not Day −1 close** — a trade can only be entered once the
  market opens after the news is public, so returns exclude the overnight/pre-market gap.
- **Event-level vs. portfolio-level performance** are reported separately in the Strategy
  Builder: event-level treats each trade as an independent observation, while
  portfolio-level buckets overlapping trades into non-overlapping rebalance windows before
  compounding, so overlapping positions are never double-counted.

## Roadmap

The architecture is designed to be extensible for:

- Live earnings calendar
- AI earnings-call summaries
- SEC filing analysis
- Analyst estimate revisions
- Options implied moves
- Post-earnings announcement drift
- Insider trading data
- Institutional ownership
- News sentiment
- Machine-learning models
- User accounts, saved strategies, and watchlists

## Disclaimer

Earnings Reaction Engine is provided for educational and historical research purposes
only. Historical performance does not guarantee future results. Nothing on this website
constitutes investment advice.

## License

MIT — see [LICENSE](./LICENSE).
