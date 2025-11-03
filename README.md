# World Explorers – Starter Kit

This starter kit includes:
- **Expo** app (iOS/Android/Web via `react-native-web`)
- **Supabase** schema (Postgres), RLS policies, and **Edge Functions** (Deno) stubs
- Minimal **daily puzzle** logic, local-only demo seed, and ready-to-wire API calls

> Tested for Expo SDK 54 / RN 0.81 and Supabase Edge Functions (Deno).

## Quick Start

### 1) Mobile/Web App
```bash
cd apps/mobile
npm i
npm run start     # press i for iOS simulator, a for Android, or w for Web (PWA dev)
```

### 2) Supabase (local or hosted)
- Create a Supabase project.
- In the dashboard SQL editor, run files from `infra/supabase/migrations/000_schema.sql` and `infra/supabase/policies/000_rls.sql`.
- Deploy edge functions:
```bash
cd infra/supabase/functions/seed_daily_puzzles
supabase functions deploy seed_daily_puzzles
cd ../purchase_validate
supabase functions deploy purchase_validate
```

### 3) Environment Variables
Create `apps/mobile/.env` and set (or use Expo secrets):
```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

### 4) Stripe / App Store / Play (Later)
- Web: create a Product in Stripe and price for $2.99/mo; configure Checkout + Webhooks.
- Mobile: use StoreKit / Google Play Billing; pipe receipts to `purchase_validate` function.

## Repo Layout
```
world-explorers-starter/
  apps/mobile/               # Expo app
  infra/supabase/            # Postgres, RLS, Edge Functions
  infra/scripts/             # data prep placeholders
```

## Update: Supabase wiring + real shapes

- Added RPC `get_daily(date, tz_bucket)` and RLS to allow public read of `daily_puzzle`.
- Daily screen now calls Supabase RPC via `lib/daily.ts` with graceful fallback to local seed.
- Added `CountryShape` component using SVG paths from `assets/country_paths.json` (placeholder for TopoJSON).
- To use real Natural Earth assets, replace `country_paths.json` with generated SVG paths or integrate a TopoJSON renderer.

## Professional wiring done

- **Theme**: persisted (light/dark/system) via AsyncStorage + system detection.
- **Daily attempts**: transactional SQL `record_attempt(...)` with streak logic & one-per-day guard.
- **Client**: `Daily` screen calls `record_attempt`; shows streak on result.
- **Pro entitlements**: Stripe webhook scaffold + mobile receipts endpoint stub.
- **Shapes pipeline**: Node script to convert TopoJSON → SVG path JSON (`country_paths.json`).

### Production TODOs
- Replace Stripe webhook verification with official Stripe SDK & signature check.
- Implement Apple/Google receipt validation against platform APIs.
- Add rate limiting to RPC/functions (Supabase Edge throttling) and abuse monitoring.
## GitHub & Docker Delivery

### Push to GitHub
1. Create an empty repo on GitHub (e.g., `world-explorers`).
2. Initialize and push:
```bash
git init
git add .
git commit -m "feat: initial starter with docker + supabase"
git branch -M main
git remote add origin https://github.com/<you>/world-explorers.git
git push -u origin main
```

3. Set repo **Actions secrets** for CI (Settings → Secrets → Actions):
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`

### Run locally with Docker + Supabase CLI

> Prereqs: Docker Desktop, Node 20, Supabase CLI (`brew install supabase/tap/supabase`)

1. Start Supabase services locally:
```bash
make env
supabase start
# copy the database URL printed as `DB URL` into your shell as SUPABASE_DB_URL
export SUPABASE_DB_URL="postgresql://postgres:postgres@localhost:54322/postgres"
make supabase-migrate
```

2. Precompute daily puzzles (optional one-off):
```bash
supabase functions deploy seed_daily_puzzles
curl "http://localhost:54321/functions/v1/seed_daily_puzzles?date=$(date +%F)"
```

3. Build and run the web app in Docker:
```bash
# update .env with EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321 and the anon key from `supabase start`
make web-up
# open http://localhost:8080
```

4. Stop services:
```bash
make web-down
supabase stop
```
# worldexplorer
