# Deploying Earnings Reaction Engine Publicly

This is a step-by-step walkthrough to take this project from your local machine to a public
URL anyone can visit — no local computer needs to stay running. The path is:

**GitHub → managed PostgreSQL → Vercel → migrate → seed → verify → (optional) custom domain**

Total time: about 15–20 minutes, and every step below uses a free tier.

---

## 1. Create the GitHub repository

The local repo is already initialized and all files are staged (`git init` + `git add -A`
have been run for you — `.env`, `node_modules/`, and `.next/` are correctly excluded via
`.gitignore`). You just need to set your git identity and make the first commit:

```bash
cd earnings-reaction-engine
git config user.email "you@example.com"
git config user.name "Your Name"
git commit -m "Initial commit: Earnings Reaction Engine"
```

(If you're starting fresh instead: `git init`, `git add .`, then the commit above.)

Create a new **empty** repository on GitHub (no README/license/gitignore — you already have
them): go to [github.com/new](https://github.com/new), name it `earnings-reaction-engine`,
and do **not** initialize it with any files. Then:

```bash
git remote add origin https://github.com/<your-username>/earnings-reaction-engine.git
git branch -M main
git push -u origin main
```

Double-check `.env` was **not** committed (`git status` should not show it — it's covered by
`.gitignore`). If it shows up, remove it from the index before pushing:
`git rm --cached .env`.

---

## 2. Create the production PostgreSQL database

Pick one managed Postgres provider — **Neon** is recommended (generous free tier, instant
provisioning, serverless so it scales to zero when idle):

### Option A — Neon (recommended)

1. Go to [neon.tech](https://neon.tech) and sign up / log in.
2. Create a new project — name it `earnings-reaction-engine`.
3. On the project dashboard, copy the **pooled connection string** (Neon shows a toggle for
   "Pooled connection" — use that one for `DATABASE_URL`). It looks like:
   ```
   postgresql://<user>:<password>@<host>-pooler.<region>.aws.neon.tech/<db>?sslmode=require
   ```
4. Also copy the **direct (non-pooled) connection string** — you'll use it for `DIRECT_URL`,
   which Prisma needs for running migrations against a pooled provider.

### Option B — Supabase

1. Go to [supabase.com](https://supabase.com), create a new project.
2. Project Settings → Database → Connection string → copy the **URI** (use the "Transaction"
   pooler mode for `DATABASE_URL` and the "Session" mode / direct connection for `DIRECT_URL`).

### Option C — Vercel Postgres

1. In your Vercel dashboard (after step 3 below), go to Storage → Create Database →
   Postgres. Vercel automatically injects `DATABASE_URL` into your project's environment
   variables — you can skip manually setting it in step 4.

---

## 3. Create the Vercel project

1. Go to [vercel.com/new](https://vercel.com/new) and log in (GitHub login is easiest).
2. Click **Import** next to your `earnings-reaction-engine` GitHub repository. If you don't
   see it, click "Adjust GitHub App Permissions" and grant access to the repo.
3. Framework Preset should auto-detect as **Next.js** — leave the build settings as default
   (`next build`, output directory auto-detected).
4. **Do not click Deploy yet** — first add the environment variables in the next step (or add
   them now in the "Environment Variables" section of this same import screen).

---

## 4. Add environment variables in Vercel

In the Vercel project's **Settings → Environment Variables** (or the import screen), add,
for the **Production** environment:

| Variable | Value |
|---|---|
| `DATABASE_URL` | The pooled connection string from step 2 |
| `DIRECT_URL` | The direct connection string from step 2 (Neon/Supabase only) |
| `NEXT_PUBLIC_SITE_URL` | Your future Vercel URL, e.g. `https://earnings-reaction-engine.vercel.app` (you can update this after the first deploy once you know the real URL) |

Leave `PRICE_DATA_API_KEY`, `FUNDAMENTALS_API_KEY`, and `EARNINGS_CALENDAR_API_KEY` unset —
they're only needed if you later wire up a real data provider (see README → Data &
Methodology).

`prisma/schema.prisma` already declares both `url` (pooled) and `directUrl` (non-pooled,
migrations-only) on the datasource, so Neon/Supabase work out of the box once both env vars
are set. If you're on Vercel Postgres and only have one connection string, set `DIRECT_URL`
to the same value as `DATABASE_URL`.

---

## 5. Deploy

Click **Deploy** in Vercel. The build will:

1. Run `npm install` (which triggers `prisma generate` via the `postinstall` script).
2. Run `next build`.

The **database schema does not exist yet** at this point, so any page hitting the database
will error until you run migrations in the next step — that's expected and fine.

---

## 6. Run production database migrations

From your local machine, point at the production database temporarily and run:

```bash
# Use the SAME DATABASE_URL (and DIRECT_URL, if set) you put in Vercel
DATABASE_URL="<your production DATABASE_URL>" \
DIRECT_URL="<your production DIRECT_URL>" \
npx prisma migrate deploy
```

`migrate deploy` (not `migrate dev`) applies the existing migration files in
`prisma/migrations/` without prompting or generating new ones — the correct command for
production.

---

## 7. Seed the production database

```bash
DATABASE_URL="<your production DATABASE_URL>" \
DIRECT_URL="<your production DIRECT_URL>" \
npm run db:seed
```

This populates the 20 companies and ~160 demo earnings events. It's safe to re-run — the
seed script upserts by ticker and by (company, fiscal year, fiscal quarter), so re-running it
updates records in place rather than duplicating them.

---

## 8. Verify the public site works

Visit the URL Vercel gives you (Vercel project → Deployments → the latest deployment's URL,
also shown on your project's overview page — something like
`https://earnings-reaction-engine-<hash>.vercel.app`, plus a stable
`https://earnings-reaction-engine.vercel.app` alias). Check:

- The landing page loads and shows real event/company counts (not zero).
- `/dashboard` renders charts with data.
- `/stocks/NVDA` (or any seeded ticker) shows earnings history.
- `/database` table loads and CSV export works.
- An invalid ticker like `/stocks/ZZZZ` returns a proper 404 page.

If `NEXT_PUBLIC_SITE_URL` was a placeholder, update it now to the real URL in Vercel's
environment variables and redeploy (Vercel → Deployments → ⋯ → Redeploy) so
`robots.txt`/`sitemap.xml` point at the correct domain.

---

## 9. Connect a custom domain (optional)

1. In the Vercel project, go to **Settings → Domains**.
2. Add your domain (e.g. `earningsreactionengine.com`).
3. Vercel shows the DNS records to add (either an `A` record + `www` `CNAME`, or delegate
   nameservers if you bought the domain elsewhere). Add them at your domain registrar.
4. Vercel automatically provisions an SSL certificate once DNS propagates (usually minutes to
   a few hours).
5. Update `NEXT_PUBLIC_SITE_URL` to the custom domain and redeploy.

---

## Redeploying after future changes

Any push to `main` on GitHub triggers an automatic Vercel deployment. If you change
`prisma/schema.prisma`, remember to also run `prisma migrate dev --name <description>`
locally to generate the migration file, commit it, **and** run `prisma migrate deploy`
against production (step 6) after the deploy — Vercel does not run migrations for you
automatically.

---

## Troubleshooting

- **"Can't reach database server" on Vercel:** double-check `DATABASE_URL` is the *pooled*
  connection string (not the direct one) and includes `?sslmode=require`.
- **Pages show 500 errors after deploy:** you likely haven't run `prisma migrate deploy` yet
  (step 6) — the schema doesn't exist in the production database until you do.
- **Dashboard shows 0 events:** you haven't run the seed script (step 7) against production.
- **Build fails on Vercel but works locally:** run `npm run build` locally one more time
  right before pushing — TypeScript/ESLint errors that fail the production build must be
  fixed; Vercel uses the same `next build` command.
