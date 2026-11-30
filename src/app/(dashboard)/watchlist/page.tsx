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
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Watchlist</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {items.length} stock{items.length === 1 ? "" : "s"}
            {mode === "live" ? " · Rate-limited live feed" : ""}
          </p>
        </div>
        <Button size="sm" render={<Link href="/discover" />}>
          <Plus className="size-3.5" />
          Add
        </Button>
      </div>

      {error ? <p className="text-xs text-muted-foreground">{error}</p> : null}

      {items.length === 0 ? (
        <EmptyState
          title="Your watchlist is empty."
          description="Add your favorite stocks and let StrikeIQ monitor the market for you."
          action={
            <Button size="sm" render={<Link href="/discover" />}>
              Add Stocks
            </Button>
          }
        />
      ) : (
        <div className="grid gap-1.5">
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
