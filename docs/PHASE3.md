# Phase 3 — Backend integration

## What was wired

- Firebase client Auth + Firestore watchlist sync
- Firebase Admin token verification helpers
- Live providers:
  - Market data → Polygon/Massive (`MARKET_DATA_API_KEY`)
  - Options → Tradier (`OPTIONS_DATA_API_KEY`)
  - News → NewsAPI (`NEWS_API_KEY`)
  - AI explanations → OpenAI (`OPENAI_API_KEY`)
- API routes:
  - `GET /api/health`
  - `GET /api/market/quote?symbol=`
  - `GET /api/market/bars?symbol=&range=`
  - `GET /api/market/search?q=`
  - `GET /api/analysis/[symbol]`
  - `GET /api/options/[symbol]`
  - `GET /api/news/[symbol]`
- Provider registry refuses silent demo fallback when `DEMO_MODE=false`

## How to use live data

In `.env.local`:

```env
NEXT_PUBLIC_DEMO_MODE=false
DEMO_MODE=false
```

Restart `npm run dev`.

## Assessment quality (research-v0.2.0)

Detail analysis now combines:
- Technicals (SMA/EMA, RSI, MACD histogram)
- Momentum + relative volume
- News headline sentiment heuristics
- Earnings chatter from headlines (event-risk nudge)
- Optional options put/call + IV when `OPTIONS_DATA_API_KEY` is set (soft-fail if missing)
- Richer OpenAI explain payload (indicators + options + earnings hint)

Watchlist assessments remain quote-light to conserve rate limits.

## Current gaps

- `OPTIONS_DATA_API_KEY` empty → options enrichment skipped on analysis; dedicated options routes still fail clearly in live mode
- No dedicated earnings calendar vendor yet (headline heuristic only)
- Redis / workers still scaffolds
- Stripe not live
- Enable Email/Google providers in Firebase Console before auth works
- Deploy Firestore rules from `firestore.rules`

## Safety

Live failures return API errors. Demo is only used when `DEMO_MODE=true`.
