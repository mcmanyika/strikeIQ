"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StockCard } from "@/components/watchlist/stock-card";
import { Button } from "@/components/ui/button";
import { useWatchlistData } from "@/hooks/use-watchlist-data";
import { useWatchlistStore } from "@/stores/watchlist-store";

export default function WatchlistPage() {
  const items = useWatchlistStore((s) => s.items);
  const symbols = useMemo(() => items.map((i) => i.symbol), [items]);
  const { rows, loading, error, mode } = useWatchlistData(symbols);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Watchlist</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length} tracked stock{items.length === 1 ? "" : "s"}
            {mode === "live"
              ? " · Loading sequentially to stay under API rate limits"
              : ""}
          </p>
        </div>
        <Button render={<Link href="/discover" />}>
          <Plus className="size-4" />
          Add Stock
        </Button>
      </div>

      {error ? <p className="text-sm text-bearish">{error}</p> : null}

      {items.length === 0 ? (
        <EmptyState
          title="Your watchlist is empty."
          description="Add your favorite stocks and let StrikeIQ monitor the market for you."
          action={
            <Button render={<Link href="/discover" />}>Add Stocks</Button>
          }
        />
      ) : (
        <div className="grid gap-3">
          {loading && rows.length === 0
            ? symbols.map((symbol) => (
                <StockCard key={symbol} symbol={symbol} />
              ))
            : rows.map((row) => (
                <StockCard
                  key={row.symbol}
                  symbol={row.symbol}
                  quote={row.quote}
                  assessment={row.assessment}
                  error={row.error}
                />
              ))}
        </div>
      )}
    </div>
  );
}
