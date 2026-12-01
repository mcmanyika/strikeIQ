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
import { useMarketOverview } from "@/hooks/use-market-overview";
import { useWatchlistData } from "@/hooks/use-watchlist-data";
import { getGreeting } from "@/lib/market-data/market-status";
import { SignedText } from "@/components/shared/signed-text";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { useAuthStore } from "@/stores/auth-store";
import { useWatchlistStore } from "@/stores/watchlist-store";

type SortKey = "strength" | "alpha" | "movement" | "updated";

export function DashboardView() {
  const user = useAuthStore((s) => s.user);
  const items = useWatchlistStore((s) => s.items);
  const symbols = useMemo(() => items.map((i) => i.symbol), [items]);
  const { rows, bySymbol, loading, error } = useWatchlistData(symbols);
  const [sort, setSort] = useState<SortKey>("strength");
  const [greeting, setGreeting] = useState("Hello");
  const { indices: overview, loading: overviewLoading } = useMarketOverview();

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
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <section>
        <h1 className="text-xl font-semibold tracking-tight">
          {greeting}
          {user?.displayName ? `, ${user.displayName.split(" ")[0]}` : ""}
        </h1>
      </section>

      <section>
        <h2 className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Market
        </h2>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {overviewLoading && overview.length === 0
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-lg border border-border bg-card"
                />
              ))
            : overview.map((idx) => (
                <div
                  key={idx.symbol}
                  className="rounded-lg border border-border bg-card px-3 py-2"
                >
                  <p className="text-[11px] text-muted-foreground">{idx.name}</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums">
                    {formatCurrency(idx.price, { compact: true })}
                    <SignedText
                      value={idx.changePercent}
                      className="ml-1.5 text-[11px] font-normal"
                    >
                      {formatPercent(idx.changePercent)}
                    </SignedText>
                  </p>
                </div>
              ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Setups
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "CALL", count: counts.call, assessment: "CALL" as const },
            { label: "PUT", count: counts.put, assessment: "PUT" as const },
            { label: "WAIT", count: counts.wait, assessment: "WAIT" as const },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-border bg-card px-3 py-2"
            >
              <div className="flex items-center justify-between gap-2">
                <AssessmentBadge assessment={card.assessment} size="sm" />
                <p className="text-lg font-semibold tabular-nums">{card.count}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {topOpportunities.length > 0 ? (
        <section>
          <h2 className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Top
          </h2>
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {topOpportunities.map((row) => (
              <Link
                key={row.symbol}
                href={`/stock/${row.symbol}`}
                className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {row.symbol}
                    <span className="ml-1.5 font-normal text-muted-foreground">
                      {row.quote?.name}
                    </span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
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
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Watchlist
          </h2>
          <div className="flex items-center gap-2">
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger size="sm" className="w-[140px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="strength">Setup strength</SelectItem>
                <SelectItem value="alpha">Alphabetical</SelectItem>
                <SelectItem value="movement">Price movement</SelectItem>
                <SelectItem value="updated">Recently updated</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" render={<Link href="/discover" />}>
              <Plus className="size-3.5" />
              Add
            </Button>
          </div>
        </div>

        {error ? (
          <p className="mb-2 text-xs text-muted-foreground">{error}</p>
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
          <div className="grid gap-1.5">
            {sortedRows.map((row) => (
              <StockCard
                key={row.symbol}
                symbol={row.symbol}
                quote={row.quote}
                assessment={row.assessment}
                error={row.error}
              />
            ))}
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
