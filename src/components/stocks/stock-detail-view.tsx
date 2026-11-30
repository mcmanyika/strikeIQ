"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Star,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { PriceChart } from "@/components/stocks/price-chart";
import { StockAvatar } from "@/components/stocks/stock-avatar";
import {
  AssessmentBadge,
  SetupStatusLabel,
} from "@/components/signals/assessment-badge";
import { MarketStatusPill } from "@/components/shared/market-status-pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStockData } from "@/hooks/use-stock-data";
import { formatCurrency, formatDateTime, formatPercent } from "@/lib/utils/format";
import { useAlertsStore } from "@/stores/alerts-store";
import { useWatchlistStore } from "@/stores/watchlist-store";
import { cn } from "@/lib/utils";

const INDICATOR_HELP: Record<string, string> = {
  RSI: "Shows whether recent buying or selling has been stretched.",
  MACD: "Compares short and longer momentum. Crosses can hint at shifts.",
  VWAP: "Volume-weighted average price — a common intraday reference.",
  EMA: "Gives more weight to recent prices than a simple average.",
  SMA: "A simple average of recent closing prices.",
  ATR: "Average true range — a measure of typical daily movement.",
  "Relative volume": "How busy trading is versus a typical session.",
  "Bollinger Bands": "A volatility envelope around a moving average.",
  "Put/call ratio": "Compares put activity to call activity.",
  "Implied volatility": "How large a move the options market is pricing in.",
};

export function StockDetailView({ symbol }: { symbol: string }) {
  const upper = symbol.toUpperCase();
  const data = useStockData(upper, "1M");
  const has = useWatchlistStore((s) => s.has);
  const toggle = useWatchlistStore((s) => s.toggle);
  const trackView = useWatchlistStore((s) => s.trackView);
  const addAlert = useAlertsStore((s) => s.addAlert);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  useEffect(() => {
    trackView(upper);
  }, [upper, trackView]);

  if (data.loading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (data.error || !data.quote || !data.assessment) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-xl font-semibold">Unable to load stock</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {data.error ?? "No data available for this symbol."}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Live mode never falls back to demo silently. Fix the API error or enable
          DEMO_MODE.
        </p>
        <Button className="mt-6" render={<Link href="/discover" />}>
          Back to Discover
        </Button>
      </div>
    );
  }

  const quote = data.quote;
  const assessment = data.explanation ?? data.assessment;
  const positive = quote.changePercent >= 0;
  const onWatchlist = has(upper);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <StockAvatar symbol={upper} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">
                  {quote.name}
                </h1>
                <span className="text-muted-foreground">{quote.symbol}</span>
                <MarketStatusPill />
                <span className="rounded-full border border-border px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                  {data.mode}
                </span>
              </div>
              <p className="mt-2 text-3xl font-semibold tabular-nums">
                {formatCurrency(quote.price)}
                <span
                  className={cn(
                    "ml-3 text-base font-medium",
                    positive ? "text-bullish" : "text-bearish",
                  )}
                >
                  {formatCurrency(quote.change, { signed: true })} (
                  {formatPercent(quote.changePercent)})
                </span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Updated {formatDateTime(quote.updatedAt)}
                {quote.isDemo ? " · Demo data" : " · Live feed"}
              </p>
            </div>
          </div>
          <Button
            variant={onWatchlist ? "secondary" : "outline"}
            onClick={() => {
              toggle(upper);
              toast.success(
                onWatchlist
                  ? `Removed ${upper} from watchlist`
                  : `Added ${upper} to watchlist`,
              );
            }}
          >
            <Star className={cn("size-4", onWatchlist && "fill-current")} />
            {onWatchlist ? "Watching" : "Add to Watchlist"}
          </Button>
        </div>
      </section>

      <PriceChart symbol={upper} bars={data.bars} isDemo={quote.isDemo} />

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <AssessmentBadge assessment={assessment.assessment} />
          <SetupStatusLabel status={assessment.status} />
          {data.assessment.strength != null ? (
            <span className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
              Setup strength {data.assessment.strength}/100
            </span>
          ) : null}
        </div>
        {data.assessment.strength != null ? (
          <p className="mt-2 text-xs text-muted-foreground">
            This score is experimental research output — not a probability of
            profit.
          </p>
        ) : null}
        <p className="mt-4 text-lg font-medium">{assessment.summary}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Why this assessment?</h2>
          <ul className="mt-3 space-y-2">
            {assessment.reasons.map((reason) => (
              <li key={reason} className="text-sm text-muted-foreground">
                • {reason}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Risks to review</h2>
          <ul className="mt-3 space-y-2">
            {assessment.risks.map((item) => (
              <li key={item} className="text-sm text-muted-foreground">
                • {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {data.news.length > 0 ? (
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Related news</h2>
          <ul className="mt-3 space-y-3">
            {data.news.slice(0, 5).map((article) => (
              <li key={article.id}>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium hover:underline"
                >
                  {article.title}
                </a>
                <p className="text-xs text-muted-foreground">
                  {article.source}
                  {article.isDemo ? " · Demo" : ""}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {data.levels ? (
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Important price levels</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Horizon: {data.levels.horizon}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              ["Current", data.levels.current],
              ["Entry condition", data.levels.entryCondition],
              ["Support", data.levels.support],
              ["Resistance", data.levels.resistance],
              ["Potential target", data.levels.target],
              ["Invalidation", data.levels.invalidation],
            ].map(([label, value]) =>
              value == null ? null : (
                <div key={String(label)} className="rounded-xl bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="mt-1 font-semibold tabular-nums">
                    {formatCurrency(Number(value))}
                  </p>
                </div>
              ),
            )}
          </div>
        </section>
      ) : null}

      {data.risk ? (
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Risk assessment</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
            <p>
              Relative setup risk:{" "}
              <span className="font-medium capitalize">{data.risk.relativeRisk}</span>
            </p>
            <p>
              Volatility:{" "}
              <span className="font-medium capitalize">{data.risk.volatility}</span>
            </p>
            <p>
              Upcoming earnings:{" "}
              <span className="font-medium">
                {data.risk.upcomingEarnings ?? "None noted"}
              </span>
            </p>
            <p>
              Conflicting indicators:{" "}
              <span className="font-medium">
                {data.risk.conflictingIndicators ? "Yes" : "No"}
              </span>
            </p>
          </div>
        </section>
      ) : null}

      <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {assessment.assessment !== "WAIT" ? (
          <>
            <Button
              className="h-11"
              render={<Link href={`/stock/${upper}/options?type=CALL`} />}
            >
              Explore Call Options
            </Button>
            <Button
              className="h-11"
              variant="outline"
              render={<Link href={`/stock/${upper}/options?type=PUT`} />}
            >
              Explore Put Options
            </Button>
          </>
        ) : (
          <Button className="h-11" variant="outline" render={<Link href="/learn" />}>
            Learn while you wait
          </Button>
        )}
        <Button
          className="h-11"
          variant="outline"
          onClick={() => {
            addAlert({
              category: "entry_condition",
              symbol: upper,
              title: `${upper} — Alert saved`,
              body: `We'll notify you when monitored conditions change for ${upper}.`,
            });
            toast.success("Alert preference saved");
          }}
        >
          <Bell className="size-4" />
          Notify Me
        </Button>
        <Button
          className="h-11"
          variant="outline"
          render={<Link href="/paper-trading" />}
        >
          <Wallet className="size-4" />
          Paper Trade
        </Button>
      </section>

      {data.indicators ? (
        <section className="rounded-2xl border border-border bg-card">
          <button
            type="button"
            className="flex w-full items-center justify-between p-5 text-left"
            onClick={() => setAdvancedOpen((o) => !o)}
          >
            <span className="font-semibold">Advanced analytics</span>
            {advancedOpen ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </button>
          {advancedOpen ? (
            <div className="space-y-3 border-t border-border p-5 pt-4">
              {[
                ["RSI", data.indicators.rsi?.toFixed(1)],
                [
                  "MACD",
                  data.indicators.macd
                    ? `${data.indicators.macd.value} / signal ${data.indicators.macd.signal}`
                    : null,
                ],
                ["VWAP", data.indicators.vwap?.toFixed(2)],
                ["EMA", data.indicators.ema20?.toFixed(2)],
                ["SMA", data.indicators.sma50?.toFixed(2)],
                ["ATR", data.indicators.atr?.toFixed(2)],
                ["Relative volume", data.indicators.relativeVolume?.toFixed(2)],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-sm tabular-nums text-muted-foreground">
                      {value ?? "—"}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {INDICATOR_HELP[String(label)]}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
