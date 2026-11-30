"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { StockAvatar } from "@/components/stocks/stock-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_MODE } from "@/config/app";
import { fetchSearch } from "@/lib/api/client";
import {
  DEMO_STOCKS,
  getDemoAssessment,
  getDemoQuote,
  searchDemoStocks,
} from "@/lib/demo/stocks";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { useWatchlistStore } from "@/stores/watchlist-store";
import { cn } from "@/lib/utils";
import type { StockQuote } from "@/types";

export function DiscoverView() {
  const [query, setQuery] = useState("");
  const debounced = useDeferredValue(query);
  const has = useWatchlistStore((s) => s.has);
  const toggle = useWatchlistStore((s) => s.toggle);
  const recentlyViewed = useWatchlistStore((s) => s.recentlyViewed);
  const [liveResults, setLiveResults] = useState<StockQuote[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const demoResults = useMemo(() => searchDemoStocks(debounced), [debounced]);
  const results = DEMO_MODE ? demoResults : liveResults;
  const searching = query !== debounced;

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (DEMO_MODE || !debounced.trim()) {
        if (!cancelled) {
          setLiveResults([]);
          setSearchError(null);
        }
        return;
      }
      void (async () => {
        try {
          const res = await fetchSearch(debounced);
          if (!cancelled) {
            setLiveResults(res.results);
            setSearchError(null);
          }
        } catch (error) {
          if (!cancelled) {
            setLiveResults([]);
            setSearchError(
              error instanceof Error ? error.message : "Search failed",
            );
          }
        }
      })();
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [debounced]);

  const bullish = DEMO_STOCKS.filter((s) => s.assessment === "CALL").map(
    (s) => s.symbol,
  );
  const bearish = DEMO_STOCKS.filter((s) => s.assessment === "PUT").map(
    (s) => s.symbol,
  );
  const trending = ["NVDA", "TSLA", "AAPL", "SPY", "QQQ"];
  const mostActive = ["NVDA", "TSLA", "AMD", "AAL", "SPY"];

  function toggleWatch(symbol: string) {
    const watching = has(symbol);
    toggle(symbol);
    toast.success(watching ? `Removed ${symbol}` : `Added ${symbol}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Discover</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search stocks and add them to your watchlist in one tap.
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-11 pl-9 pr-9"
          placeholder="Search symbol or company name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query ? (
          <button
            type="button"
            className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
            onClick={() => setQuery("")}
            aria-label="Clear search"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      {query.trim() ? (
        <section className="space-y-2">
          <h2 className="text-sm font-medium text-muted-foreground">
            Search results{searching ? "…" : ""}
          </h2>
          {searchError ? (
            <p className="text-sm text-bearish">{searchError}</p>
          ) : results.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {DEMO_MODE
                ? "No matching stocks in the demo universe."
                : "No matching stocks found."}
            </p>
          ) : (
            results.map((quote) => (
              <ResultRow
                key={quote.symbol}
                symbol={quote.symbol}
                watching={has(quote.symbol)}
                onToggle={() => toggleWatch(quote.symbol)}
              />
            ))
          )}
        </section>
      ) : (
        <>
          <Section title="Trending stocks" symbols={trending} onToggle={toggleWatch} has={has} />
          <Section title="Most active" symbols={mostActive} onToggle={toggleWatch} has={has} />
          <Section
            title="Potential bullish setups"
            symbols={bullish}
            onToggle={toggleWatch}
            has={has}
          />
          <Section
            title="Potential bearish setups"
            symbols={bearish}
            onToggle={toggleWatch}
            has={has}
          />
          <section className="rounded-2xl border border-border bg-card p-4">
            <h2 className="font-semibold">Upcoming earnings</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              NVDA — In about 3 weeks (demo). Earnings can invalidate setups and
              inflate premiums.
            </p>
          </section>
          {recentlyViewed.length > 0 ? (
            <Section
              title="Recently viewed"
              symbols={recentlyViewed}
              onToggle={toggleWatch}
              has={has}
            />
          ) : null}
        </>
      )}
    </div>
  );
}

function Section({
  title,
  symbols,
  onToggle,
  has,
}: {
  title: string;
  symbols: string[];
  onToggle: (symbol: string) => void;
  has: (symbol: string) => boolean;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      <div className="space-y-2">
        {symbols.map((symbol) => (
          <ResultRow
            key={`${title}-${symbol}`}
            symbol={symbol}
            watching={has(symbol)}
            onToggle={() => onToggle(symbol)}
          />
        ))}
      </div>
    </section>
  );
}

function ResultRow({
  symbol,
  watching,
  onToggle,
}: {
  symbol: string;
  watching: boolean;
  onToggle: () => void;
}) {
  const quote = getDemoQuote(symbol);
  const assessment = getDemoAssessment(symbol);
  if (!quote || !assessment) return null;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
      <Link
        href={`/stock/${symbol}`}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <StockAvatar symbol={symbol} size="sm" />
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {quote.symbol}{" "}
            <span className="font-normal text-muted-foreground">
              {quote.name}
            </span>
          </p>
          <p className="text-sm tabular-nums">
            {formatCurrency(quote.price)}{" "}
            <span
              className={cn(
                quote.changePercent >= 0 ? "text-bullish" : "text-bearish",
              )}
            >
              {formatPercent(quote.changePercent)}
            </span>
          </p>
        </div>
      </Link>
      <AssessmentBadge assessment={assessment.assessment} size="sm" />
      <Button
        size="icon"
        variant={watching ? "secondary" : "outline"}
        onClick={onToggle}
        aria-label={watching ? "Remove from watchlist" : "Add to watchlist"}
      >
        {watching ? <X className="size-4" /> : <Plus className="size-4" />}
      </Button>
    </div>
  );
}
