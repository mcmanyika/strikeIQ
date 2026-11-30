# StrikeIQ Task Checklist

Last updated: 2026-11-30

## Phase 1 — Foundation and UI

- [x] Inspect repository (empty; greenfield)
- [x] Initialize Next.js + TypeScript + Tailwind
- [x] Install shadcn/ui and core dependencies
- [x] Create IMPLEMENTATION_PLAN.md / ARCHITECTURE.md / TASKS.md
- [x] Design system CSS variables (StrikeIQ palette)
- [x] Shared types and config
- [x] Demo market/options/signal providers
- [x] Zustand stores
- [x] App shell: sidebar + mobile bottom nav
- [x] Theme provider (light/dark)
- [x] Landing page
- [x] Login / Register screens
- [x] Onboarding wizard (5 steps)
- [x] Dashboard (greeting, market overview, opportunity summary, watchlist)
- [x] Demo mode banner
- [x] `.env.example`
- [x] Lint + typecheck + build pass

## Phase 2 — Core UX

- [x] Discover page (search, trending, setups)
- [x] Stock details page + assessment
- [x] Interactive charts (line default, candlestick)
- [x] Options finder (budget → hold → risk → contracts)
- [x] P&L calculator + payoff chart
- [x] Watchlist page
- [x] Alerts center
- [x] Paper trading
- [x] Signal history
- [x] Learning center
- [x] Profile / Settings / Subscription
- [x] Legal pages
- [x] Admin shell (demo)

## Phase 3 — Backend

- [x] Firebase client + admin scaffolding
- [x] Firestore rules draft
- [x] API routes with Zod
- [x] Live providers (Polygon/Massive, Tradier, NewsAPI, OpenAI)
- [x] Quantitative signal engine module (experimental classifier)
- [x] AI explanation Zod schema
- [x] Live OpenAI endpoint
- [x] Provider registry (no silent demo fallback)
- [ ] OPTIONS_DATA_API_KEY still needed for live options
- [ ] Enable Firebase Auth providers in console

## Phase 4 — Monitoring

- [ ] Redis client
- [x] Worker scaffolds (market-monitor / signal-processor / notification-worker)
- [ ] FCM wiring
- [ ] Dedup / cooldown / quiet hours

## Phase 5 — Monetization & validation

- [ ] Stripe Checkout + Portal + webhooks
- [ ] Plan limits enforcement (server-side)
- [ ] Admin operations (live)
- [ ] Backtesting harness
- [x] Unit tests for P&L calculations
- [ ] Integration / Playwright tests
- [ ] Production deploy prep

## Known incomplete / blockers

- Real Firebase, market, options, news, OpenAI, Redis, Stripe credentials not available
- Auth is demo/local (Zustand + localStorage) until Firebase is wired
- Continuous monitoring workers throw until Redis + providers are configured
- Stripe subscription checkout disabled in UI (demo)
- Personalized recommendation feature flag remains off
