# StrikeIQ Workers

Dedicated background processes for continuous market monitoring.

## Packages (scaffolded)

| Worker | Responsibility |
|---|---|
| `market-monitor/` | Deduplicate watched symbols, fetch/cache quotes, respect rate limits |
| `signal-processor/` | Recalculate indicators & assessments on relevant data changes |
| `notification-worker/` | Deliver in-app / FCM / email alerts with dedupe + quiet hours |

## Phase status

Phase 1–2 ship **UI + demo data** only. These workers are structural placeholders until Redis, provider keys, and hosting are available.

Do **not** run continuous monitoring inside browser components.
