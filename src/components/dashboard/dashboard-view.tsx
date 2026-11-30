"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StockCard } from "@/components/watchlist/stock-card";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWatchlistData } from "@/hooks/use-watchlist-data";
import { getDemoMarketOverview } from "@/lib/demo/stocks";
import { getGreeting } from "@/lib/market-data/market-status";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { useAuthStore } from "@/stores/auth-store";
import { useWatchlistStore } from "@/stores/watchlist-store";
import { cn } from "@/lib/utils";

type SortKey = "strength" | "alpha" | "movement" | "updated";

export function DashboardView() {
  const user = useAuthStore((s) => s.user);
  const items = useWatchlistStore((s) => s.items);
  const symbols = useMemo(() => items.map((i) => i.symbol), [items]);
  const { rows, bySymbol, loading, error, mode } = useWatchlistData(symbols);
  const [sort, setSort] = useState<SortKey>("strength");
  const [greeting, setGreeting] = useState("Hello");
  const overview = getDemoMarketOverview();

  useEffect(() => {
    const id = window.setTimeout(() => setGreeting(getGreeting()), 0);
    return () => window.clearTimeout(id);
  }, []);

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      switch (sort) {
        case "alpha":
          return a.symbol.localeCompare(b.symbol);
        case "movement":
          return (
            Math.abs(b.quote?.changePercent ?? 0) -
            Math.abs(a.quote?.changePercent ?? 0)
          );
        case "updated":
          return (b.quote?.updatedAt ?? "").localeCompare(
            a.quote?.updatedAt ?? "",
          );
        case "strength":
        default:
          return (b.assessment?.strength ?? -1) - (a.assessment?.strength ?? -1);
      }
    });
  }, [rows, sort]);

  const counts = useMemo(() => {
    let call = 0;
    let put = 0;
    let wait = 0;
    for (const row of sortedRows) {
      const a = row.assessment?.assessment;
      if (a === "CALL") call += 1;
      else if (a === "PUT") put += 1;
      else wait += 1;
    }
    return { call, put, wait };
  }, [sortedRows]);

  const topOpportunities = useMemo(
    () =>
      sortedRows
        .filter(
          (row) =>
            row.assessment &&
            row.assessment.assessment !== "WAIT" &&
            (row.assessment.strength ?? 0) >= 55,
        )
        .slice(0, 3),
    [sortedRows],
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          {greeting}
          {user?.displayName ? `, ${user.displayName.split(" ")[0]}` : ""}.
        </h1>
        <p className="mt-1 text-muted-foreground">
          Here is what your watchlist is telling you.
          {mode === "live" ? " Live quotes load one-by-one to respect API limits." : ""}
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">
          Market overview
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {overview.map((idx) => (
            <div
              key={idx.symbol}
              className="rounded-2xl border border-border bg-card p-3"
            >
              <p className="text-xs text-muted-foreground">{idx.name}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {formatCurrency(idx.price, { compact: true })}
              </p>
              <p
                className={cn(
                  "text-sm font-medium tabular-nums",
                  idx.changePercent >= 0 ? "text-bullish" : "text-bearish",
                )}
              >
                {formatPercent(idx.changePercent)}
              </p>
            </div>
          ))}
        </div>
        {mode === "live" ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Index strip is still demo reference data until a broad-market feed is
            connected.
          </p>
        ) : null}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">
          Opportunity summary
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "CALL setups", count: counts.call, assessment: "CALL" as const },
            { label: "PUT setups", count: counts.put, assessment: "PUT" as const },
            { label: "WAIT", count: counts.wait, assessment: "WAIT" as const },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-border bg-card p-4"
            >
              <AssessmentBadge assessment={card.assessment} size="sm" />
              <p className="mt-3 text-3xl font-semibold tabular-nums">
                {card.count}
              </p>
              <p className="text-xs text-muted-foreground">{card.label}</p>
            </div>
          ))}
        </div>
      </section>

      {topOpportunities.length > 0 ? (
        <section>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            Top opportunities
          </h2>
          <div className="space-y-2">
            {topOpportunities.map((row) => (
              <Link
                key={row.symbol}
                href={`/stock/${row.symbol}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-accent/40"
              >
                <div>
                  <p className="font-semibold">
                    {row.quote?.name ?? row.symbol}{" "}
                    <span className="text-muted-foreground">{row.symbol}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {row.assessment?.summary}
                  </p>
                </div>
                {row.assessment ? (
                  <AssessmentBadge
                    assessment={row.assessment.assessment}
                    size="sm"
                  />
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">Watchlist</h2>
          <div className="flex items-center gap-2">
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="strength">Setup strength</SelectItem>
                <SelectItem value="alpha">Alphabetical</SelectItem>
                <SelectItem value="movement">Price movement</SelectItem>
                <SelectItem value="updated">Recently updated</SelectItem>
              </SelectContent>
            </Select>
            <Button render={<Link href="/discover" />}>
              <Plus className="size-4" />
              Add Stock
            </Button>
          </div>
        </div>

        {error ? (
          <p className="mb-3 text-sm text-bearish">{error}</p>
        ) : null}

        {symbols.length === 0 ? (
          <EmptyState
            title="Your watchlist is empty."
            description="Add your favorite stocks and let StrikeIQ monitor the market for you."
            action={
              <Button render={<Link href="/discover" />}>
                <Plus className="size-4" />
                Add Stocks
              </Button>
            }
          />
        ) : loading && sortedRows.length === 0 ? (
          <div className="space-y-3">
            {symbols.map((symbol) => (
              <StockCard key={symbol} symbol={symbol} />
            ))}
          </div>
        ) : (
          <div className="grid gap-3">
            {sortedRows.map((row) => (
              <StockCard
                key={row.symbol}
                symbol={row.symbol}
                quote={row.quote}
                assessment={row.assessment}
                error={row.error}
              />
            ))}
            {/* Keep store order symbols that haven't returned yet */}
            {loading
              ? symbols
                  .filter((s) => !bySymbol.has(s))
                  .map((symbol) => (
                    <StockCard key={`pending-${symbol}`} symbol={symbol} />
                  ))
              : null}
          </div>
        )}
      </section>
    </div>
  );
}
