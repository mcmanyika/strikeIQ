"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { toast } from "sonner";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { Sparkline } from "@/components/charts/sparkline";
import { StockAvatar } from "@/components/stocks/stock-avatar";
import { Button } from "@/components/ui/button";
import { getDemoSparkline } from "@/lib/demo/stocks";
import {
  formatCurrency,
  formatPercent,
  formatRelativeTime,
} from "@/lib/utils/format";
import { useWatchlistStore } from "@/stores/watchlist-store";
import { cn } from "@/lib/utils";
import type { StockAssessment, StockQuote } from "@/types";

export function StockCard({
  symbol,
  quote,
  assessment,
  error,
  showRemove = true,
  className,
}: {
  symbol: string;
  quote?: StockQuote | null;
  assessment?: StockAssessment | null;
  error?: string | null;
  showRemove?: boolean;
  className?: string;
}) {
  const remove = useWatchlistStore((s) => s.remove);
  const [nowMs, setNowMs] = useState<number | undefined>(undefined);
  const sparkline =
    quote?.isDemo !== false && quote ? getDemoSparkline(symbol) : [];

  useEffect(() => {
    const id = window.setTimeout(() => setNowMs(Date.now()), 0);
    return () => window.clearTimeout(id);
  }, []);

  function handleRemove(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    remove(symbol);
    toast.success(`Removed ${symbol.toUpperCase()} from watchlist`);
  }

  if (error) {
    return (
      <div
        className={cn(
          "relative rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-medium text-foreground">{symbol}</p>
            <p className="mt-1">{error}</p>
          </div>
          {showRemove ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${symbol} from watchlist`}
              onClick={handleRemove}
            >
              <X className="size-4" />
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  if (!quote || !assessment) {
    return (
      <div
        className={cn(
          "relative h-[120px] animate-pulse rounded-2xl border border-border bg-card",
          className,
        )}
      >
        {showRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-2 right-2"
            aria-label={`Remove ${symbol} from watchlist`}
            onClick={handleRemove}
          >
            <X className="size-4" />
          </Button>
        ) : null}
      </div>
    );
  }

  const positive = quote.changePercent >= 0;

  return (
    <div
      className={cn(
        "relative rounded-2xl border border-border bg-card transition-colors hover:bg-accent/40",
        className,
      )}
    >
      {showRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute top-2 right-2 z-10"
          aria-label={`Remove ${symbol} from watchlist`}
          onClick={handleRemove}
        >
          <X className="size-4" />
        </Button>
      ) : null}

      <Link
        href={`/stock/${symbol}`}
        className="block rounded-2xl p-4 pr-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-start gap-3">
          <StockAvatar symbol={symbol} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold tracking-tight">
                  {quote.name}
                  <span className="ml-1.5 font-medium text-muted-foreground">
                    {quote.symbol}
                  </span>
                </p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums">
                  {formatCurrency(quote.price)}
                  <span
                    className={cn(
                      "ml-2 text-sm font-medium",
                      positive ? "text-bullish" : "text-bearish",
                    )}
                  >
                    {formatPercent(quote.changePercent)}
                  </span>
                </p>
              </div>
              {sparkline.length > 0 ? (
                <Sparkline data={sparkline} positive={positive} />
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <AssessmentBadge assessment={assessment.assessment} size="sm" />
              <span className="text-sm text-muted-foreground">
                {assessment.summary}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    quote.isDemo ? "bg-caution" : "bg-bullish",
                  )}
                />
                {quote.isDemo ? "Demo" : "Live"}
              </span>
              <span aria-hidden>·</span>
              <span>Updated {formatRelativeTime(quote.updatedAt, nowMs)}</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
