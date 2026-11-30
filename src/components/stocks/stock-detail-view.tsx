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
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { StockAvatar } from "@/components/stocks/stock-avatar";
import {
  AssessmentBadge,
  SetupStatusLabel,
} from "@/components/signals/assessment-badge";
import { MarketStatusPill } from "@/components/shared/market-status-pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStockData } from "@/hooks/use-stock-data";
import { SignedText } from "@/components/shared/signed-text";
import { formatCurrency, formatDateTime, formatPercent } from "@/lib/utils/format";
import { useAlertsStore } from "@/stores/alerts-store";
import { useWatchlistStore } from "@/stores/watchlist-store";
import { cn } from "@/lib/utils";

const PriceChart = dynamic(
  () =>
    import("@/components/stocks/price-chart").then((m) => m.PriceChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-[260px] animate-pulse rounded-lg border border-border bg-card" />
    ),
  },
);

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
  const data = useStockData(upper, "1D");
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
      <div className="mx-auto w-full max-w-5xl space-y-3">
        <Skeleton className="h-20 w-full rounded-lg" />
        <Skeleton className="h-56 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>
    );
  }

  if (data.error || !data.quote || !data.assessment) {
    return (
      <div className="mx-auto max-w-3xl rounded-lg border border-border bg-card p-6 text-center">
        <h1 className="text-lg font-semibold">Unable to load stock</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {data.error ?? "No data available for this symbol."}
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Live mode never falls back to demo silently. Fix the API error or enable
          DEMO_MODE.
        </p>
        <Button className="mt-4" size="sm" render={<Link href="/discover" />}>
          Back to Discover
        </Button>
      </div>
    );
  }

  const quote = data.quote;
  const assessment = data.explanation ?? data.assessment;
  const onWatchlist = has(upper);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <section className="rounded-lg border border-border bg-card px-3 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <StockAvatar symbol={upper} size="md" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight">
                  {quote.name}
                </h1>
                <span className="text-sm text-muted-foreground">{quote.symbol}</span>
                <MarketStatusPill />
                <span
                  className={cn(
                    "rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wide",
                    data.mode === "live"
                      ? "border-bullish/30 bg-bullish/15 text-bullish"
                      : "border-border text-muted-foreground",
                  )}
                >
                  {data.mode}
                </span>
              </div>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {formatCurrency(quote.price)}
                <SignedText
                  value={quote.changePercent}
                  className="ml-2 text-sm font-normal"
                >
                  {formatCurrency(quote.change, { signed: true })} (
                  {formatPercent(quote.changePercent)})
                </SignedText>
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Updated {formatDateTime(quote.updatedAt)}
                {quote.isDemo ? " · Demo" : " · Live"}
              </p>
            </div>
          </div>
          <Button
            size="sm"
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
            <Star className={cn("size-3.5", onWatchlist && "fill-current")} />
            {onWatchlist ? "Watching" : "Watch"}
          </Button>
        </div>
      </section>

      <PriceChart symbol={upper} isDemo={quote.isDemo} />

      <section className="rounded-lg border border-border bg-card px-3 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <AssessmentBadge assessment={assessment.assessment} />
          <SetupStatusLabel status={assessment.status} />
          {data.assessment.strength != null ? (
            <span className="rounded border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground">
              Strength {data.assessment.strength}/100
            </span>
          ) : null}
        </div>
        {data.assessment.strength != null ? (
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            Experimental research output — not a probability of profit.
          </p>
        ) : null}
        <p className="mt-2 text-sm font-medium">{assessment.summary}</p>
        {data.enriching ? (
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            Loading AI explanation…
          </p>
        ) : null}
      </section>

      <section className="grid gap-2 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-card px-3 py-3">
          <h2 className="text-sm font-medium">Why this assessment?</h2>
          <ul className="mt-2 space-y-1">
            {assessment.reasons.map((reason) => (
              <li key={reason} className="text-xs text-muted-foreground">
                · {reason}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-border bg-card px-3 py-3">
          <h2 className="text-sm font-medium">Risks to review</h2>
          <ul className="mt-2 space-y-1">
            {assessment.risks.map((item) => (
              <li key={item} className="text-xs text-muted-foreground">
                · {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {data.news.length > 0 ? (
        <section className="rounded-lg border border-border bg-card px-3 py-3">
          <h2 className="text-sm font-medium">Related news</h2>
          <ul className="mt-2 space-y-2">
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
                <p className="text-[11px] text-muted-foreground">
                  {article.source}
                  {article.isDemo ? " · Demo" : ""}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {data.levels ? (
        <section className="rounded-lg border border-border bg-card px-3 py-3">
          <h2 className="text-sm font-medium">Price levels</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Horizon: {data.levels.horizon}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {[
              ["Current", data.levels.current],
              ["Entry", data.levels.entryCondition],
              ["Support", data.levels.support],
              ["Resistance", data.levels.resistance],
              ["Target", data.levels.target],
              ["Invalidation", data.levels.invalidation],
            ].map(([label, value]) =>
              value == null ? null : (
                <div key={String(label)} className="rounded-md bg-muted/50 px-2.5 py-2">
                  <p className="text-[11px] text-muted-foreground">{label}</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums">
                    {formatCurrency(Number(value))}
                  </p>
                </div>
              ),
            )}
          </div>
        </section>
      ) : null}

      {data.risk ? (
        <section className="rounded-lg border border-border bg-card px-3 py-3">
          <h2 className="text-sm font-medium">Risk</h2>
          <div className="mt-2 grid gap-1.5 text-xs sm:grid-cols-2">
            <p>
              Relative risk:{" "}
              <span className="font-medium capitalize">{data.risk.relativeRisk}</span>
            </p>
            <p>
              Volatility:{" "}
              <span className="font-medium capitalize">{data.risk.volatility}</span>
            </p>
            <p>
              Earnings:{" "}
              <span className="font-medium">
                {data.risk.upcomingEarnings ?? "None noted"}
              </span>
            </p>
            <p>
              Conflicts:{" "}
              <span className="font-medium">
                {data.risk.conflictingIndicators ? "Yes" : "No"}
              </span>
            </p>
          </div>
        </section>
      ) : null}

      <section className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
        {assessment.assessment !== "WAIT" ? (
          <>
            <Button
              size="sm"
              className="h-9"
              render={<Link href={`/stock/${upper}/options?type=CALL`} />}
            >
              Explore Calls
            </Button>
            <Button
              size="sm"
              className="h-9"
              variant="outline"
              render={<Link href={`/stock/${upper}/options?type=PUT`} />}
            >
              Explore Puts
            </Button>
          </>
        ) : (
          <Button size="sm" className="h-9" variant="outline" render={<Link href="/learn" />}>
            Learn while you wait
          </Button>
        )}
        <Button
          size="sm"
          className="h-9"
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
          <Bell className="size-3.5" />
          Notify
        </Button>
        <Button
          size="sm"
          className="h-9"
          variant="outline"
          render={<Link href="/paper-trading" />}
        >
          <Wallet className="size-3.5" />
          Paper Trade
        </Button>
      </section>

      {data.indicators ? (
        <section className="rounded-lg border border-border bg-card">
          <button
            type="button"
            className="flex w-full items-center justify-between px-3 py-2.5 text-left"
            onClick={() => setAdvancedOpen((o) => !o)}
          >
            <span className="text-sm font-medium">Advanced analytics</span>
            {advancedOpen ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </button>
          {advancedOpen ? (
            <div className="space-y-2 border-t border-border px-3 py-2.5">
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
                    <p className="text-xs font-medium">{label}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {value ?? "—"}
                    </p>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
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
