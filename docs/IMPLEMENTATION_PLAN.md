# StrikeIQ Implementation Plan

## Status

**Phase 1 — Foundation and UI:** Complete (demo UI navigable end-to-end)  
**Phase 2 — Core UX:** Complete in demo mode  
**Demo mode:** Enabled by default (`DEMO_MODE=true`)  
**Live providers:** Stubbed behind interfaces; not connected until credentials exist  
**Verified:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`

## Goals

Deliver a polished, fully navigable interactive demo covering:

**Select stocks → Monitor watchlist → Understand CALL / PUT / WAIT → Explore options → Calculate P&L → Set alerts**

## Technical assumptions

1. **Demo-first.** All market prices, options chains, signals, and news are deterministic mock data until licensed providers are configured.
2. **Auth mock in Phase 1.** Firebase Auth UI and client flows are present; persistence uses Zustand + localStorage until Firebase Admin/client credentials are supplied.
3. **No continuous browser polling for “live” monitoring.** Worker packages exist as scaffolds; Phase 1 uses static/demo refresh semantics.
4. **Scoring weights are experimental.** Documented as unvalidated research assumptions; never presented as profit probability.
5. **No brokerage execution.** Paper trading is simulated only.
6. **Feature flags** gate personalized recommendation language until legal review.

## Unresolved dependencies

| Dependency | Status | Blocker |
|---|---|---|
| Firebase project + Auth | Pending credentials | Real auth/persistence |
| Firestore | Pending credentials | Cloud persistence |
| Massive / Polygon market data | Pending API key | Live quotes/charts |
| Tradier (or equiv.) options | Pending API key | Live option chains |
| News API | Pending API key | Live news |
| OpenAI API | Pending API key | Live AI explanations |
| Redis | Pending URL | Cache / worker shared state |
| Stripe | Pending keys | Real subscriptions |
| FCM / push | Pending Firebase messaging | Push delivery |
| Worker hosting | Pending infra | Continuous monitoring |

## Phase roadmap

### Phase 1 — Foundation and UI

- [x] Next.js App Router + TypeScript + Tailwind + shadcn/ui
- [x] Design system (StrikeIQ palette, light/dark)
- [x] Responsive nav (sidebar + mobile bottom bar)
- [x] Landing page
- [x] Auth screens (demo)
- [x] Onboarding wizard
- [x] Dashboard + demo watchlist
- [x] Demo providers and stores

### Phase 2 — Core UX

- [x] Discover, stock details, charts, assessments
- [x] Options finder + P&L calculator
- [x] Alerts, paper trading, learn, profile/settings, admin shell, legal

### Phase 3 — Backend integration (next)

- Firebase Auth + Firestore
- Provider interfaces wired to live APIs
- OpenAI explanations endpoint

### Phase 4 — Monitoring and alerts

- Workers, Redis, FCM (scaffolds present)

### Phase 5 — Monetization and validation

- Stripe, admin ops, backtesting, security, compliance, deploy

## Compliance notes

- No guaranteed-profit claims
- Clear Demo Data indicator whenever mock data is shown
- Risk disclosure routes required before public launch
- Personalized recommendations behind feature flags
