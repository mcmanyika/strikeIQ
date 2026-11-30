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
import { SignedText } from "@/components/shared/signed-text";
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
    toast.success(`Removed ${symbol.toUpperCase()}`);
  }

  if (error) {
    return (
      <div
        className={cn(
          "relative rounded-lg border border-border bg-card px-3 py-2.5 text-xs text-muted-foreground",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-medium text-foreground">{symbol}</p>
            <p className="mt-0.5 line-clamp-2">{error}</p>
          </div>
          {showRemove ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Remove ${symbol}`}
              onClick={handleRemove}
            >
              <X className="size-3.5" />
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
          "relative h-16 animate-pulse rounded-lg border border-border bg-card",
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "relative rounded-lg border border-border bg-card transition-colors hover:bg-muted/40",
        className,
      )}
    >
      {showRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="absolute top-1.5 right-1.5 z-10"
          aria-label={`Remove ${symbol}`}
          onClick={handleRemove}
        >
          <X className="size-3.5" />
        </Button>
      ) : null}

      <Link
        href={`/stock/${symbol}`}
        className="block rounded-lg px-3 py-2.5 pr-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-center gap-2.5">
          <StockAvatar symbol={symbol} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {quote.symbol}
                  <span className="ml-1.5 font-normal text-muted-foreground">
                    {quote.name}
                  </span>
                </p>
                <p className="mt-0.5 text-sm tabular-nums">
                  <span className="font-semibold">
                    {formatCurrency(quote.price)}
                  </span>
                  <SignedText
                    value={quote.changePercent}
                    className="ml-1.5 text-xs"
                  >
                    {formatPercent(quote.changePercent)}
                  </SignedText>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {sparkline.length > 0 ? (
                  <Sparkline data={sparkline} width={56} height={22} />
                ) : null}
                <AssessmentBadge assessment={assessment.assessment} size="sm" />
              </div>
            </div>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {assessment.summary}
              <span className="mx-1.5 text-border">·</span>
              {formatRelativeTime(quote.updatedAt, nowMs)}
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
}
