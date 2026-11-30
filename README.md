# StrikeIQ

AI-powered options trading intelligence — decision support, not a brokerage.

**Tagline:** You choose the stocks. We watch the market. You make the decision.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo mode is **on by default**. Use **Explore Demo** / log in with any email to walk the full journey:

Select stocks → Monitor watchlist → Understand CALL / PUT / WAIT → Explore options → Calculate P&L → Set alerts.

## Stack

- Next.js App Router · TypeScript · Tailwind CSS · shadcn/ui
- Zustand · Framer Motion · TradingView Lightweight Charts · Zod
- Firebase / Redis / Stripe / market providers — interfaces ready; credentials optional

## Docs

- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Task checklist](docs/TASKS.md)

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
```

## Compliance note

StrikeIQ does not guarantee profits or accuracy. Options can expire worthless. Paper trading is simulated. Demo data is always labeled.
