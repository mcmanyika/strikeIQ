# StrikeIQ Architecture

## Overview

StrikeIQ is a decision-support SaaS for retail options traders. The MVP separates:

1. **Presentation** — Next.js App Router UI (mobile-first)
2. **Application API** — Next.js route handlers with Zod validation
3. **Domain services** — signal engine, indicators, options filtering, P&L math
4. **Providers** — swappable market/options/news/AI adapters (demo vs live)
5. **Persistence** — Firestore (user data) + Redis (hot market cache)
6. **Workers** — dedicated processes for monitoring, signal recalculation, notifications

## High-level diagram

```text
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Next.js UI │────▶│  API Routes      │────▶│  Domain Services│
│  (Vercel)   │     │  (authz + Zod)   │     │  signals/options│
└─────────────┘     └────────┬─────────┘     └────────┬────────┘
                             │                        │
                    ┌────────▼────────┐      ┌────────▼────────┐
                    │ Firebase Auth   │      │ Provider Layer  │
                    │ Firestore       │      │ Demo | Live     │
                    └─────────────────┘      └────────┬────────┘
                                                      │
┌─────────────┐     ┌──────────────────┐     ┌────────▼────────┐
│ Workers     │────▶│ Redis cache      │◀────│ Market / Options│
│ monitor /   │     │ rate limits      │     │ News / OpenAI   │
│ signals /   │     └──────────────────┘     └─────────────────┘
│ notify      │
└──────┬──────┘
       │
┌──────▼──────┐
│ FCM / Email │
└─────────────┘
```

## Frontend structure

Route groups:

- `(marketing)` — landing
- `(auth)` — login, register, onboarding
- `(dashboard)` — authenticated product surfaces
- `(legal)` — privacy, terms, risk disclosure
- `admin` — RBAC-protected admin

Client state (Zustand):

- `authStore` — session, role, onboarding completion
- `watchlistStore` — tracked symbols
- `alertsStore` — in-app notifications
- `preferencesStore` — budget, experience, notification prefs
- `paperTradingStore` — simulated positions
- `uiStore` — sidebar, theme, demo banner

## Provider interfaces

All external data flows through interfaces under `src/lib/*`:

- `MarketDataProvider` — quotes, bars, market status
- `OptionsDataProvider` — chains, greeks (when available)
- `NewsProvider` — headlines for symbols
- `AiAnalysisProvider` — structured explanations (Zod-validated)
- `NotificationProvider` — FCM / email adapters

`DEMO_MODE=true` selects demo implementations. Live mode requires keys and never silently falls back to mock on failure.

## Signal engine

Modular scorers produce bullish/bearish evidence. Weighted blend (configurable, experimental):

| Module | Weight |
|---|---|
| Technical | 25% |
| Momentum / volume | 20% |
| Options activity | 20% |
| News sentiment | 15% |
| Market direction | 10% |
| Earnings / catalysts | 10% |

Assessment = CALL | PUT | WAIT with status lifecycle (Developing → Awaiting confirmation → Conditions met | Invalidated | Insufficient data).

WAIT when conflict, stale data, uncertainty, illiquidity, or risk triggers fire.

## Security

- Server-side session verification for protected APIs
- Role checks for admin
- Zod on all request/response bodies
- Stripe webhook signature verification
- Firestore rules: users own their subcollections
- Audit logs for sensitive admin actions

## Demo mode contract

- Deterministic data for sample symbols: AAL, TSLA, NVDA, AAPL, AMD, SPY, QQQ
- Persistent **Demo Data** indicator in UI
- Never fabricate live provider success
- Never substitute mock when live calls fail
