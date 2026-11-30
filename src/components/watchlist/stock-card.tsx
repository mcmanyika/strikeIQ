"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { Sparkline } from "@/components/charts/sparkline";
import { StockAvatar } from "@/components/stocks/stock-avatar";
import { getDemoSparkline } from "@/lib/demo/stocks";
import {
  formatCurrency,
  formatPercent,
  formatRelativeTime,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import type { StockAssessment, StockQuote } from "@/types";

export function StockCard({
  symbol,
  quote,
  assessment,
  error,
  className,
}: {
  symbol: string;
  quote?: StockQuote | null;
  assessment?: StockAssessment | null;
  error?: string | null;
  className?: string;
}) {
  const [nowMs, setNowMs] = useState<number | undefined>(undefined);
  const sparkline =
    quote?.isDemo !== false && quote ? getDemoSparkline(symbol) : [];

  useEffect(() => {
    const id = window.setTimeout(() => setNowMs(Date.now()), 0);
    return () => window.clearTimeout(id);
  }, []);

  if (error) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground",
          className,
        )}
      >
        <p className="font-medium text-foreground">{symbol}</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  if (!quote || !assessment) {
    return (
      <div
        className={cn(
          "h-[120px] animate-pulse rounded-2xl border border-border bg-card",
          className,
        )}
      />
    );
  }

  const positive = quote.changePercent >= 0;

  return (
    <Link
      href={`/stock/${symbol}`}
      className={cn(
        "block rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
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
  );
}
