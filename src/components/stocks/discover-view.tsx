"use client";

import { useDeferredValue, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { StockAvatar } from "@/components/stocks/stock-avatar";
import { SignedText } from "@/components/shared/signed-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchMarketAssessment, fetchSearch } from "@/lib/api/client";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { useWatchlistStore } from "@/stores/watchlist-store";
import type { StockAssessment, StockQuote } from "@/types";

const TRENDING = ["NVDA", "TSLA", "AAPL", "SPY", "QQQ"];
const MOST_ACTIVE = ["NVDA", "TSLA", "AMD", "MSFT", "SPY"];
const FOCUS = ["AAPL", "MSFT", "NVDA", "AMZN", "META"];

export function DiscoverView() {
  const [query, setQuery] = useState("");
  const debounced = useDeferredValue(query);
  const has = useWatchlistStore((s) => s.has);
  const toggle = useWatchlistStore((s) => s.toggle);
  const recentlyViewed = useWatchlistStore((s) => s.recentlyViewed);
  const [liveResults, setLiveResults] = useState<StockQuote[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const searching = query !== debounced;

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      if (!debounced.trim()) {
        if (!cancelled) {
          setLiveResults([]);
          setSearchError(null);
        }
        return;
      }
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

    return () => {
      cancelled = true;
    };
  }, [debounced]);

  function toggleWatch(symbol: string) {
    const watching = has(symbol);
    toggle(symbol);
    toast.success(watching ? `Removed ${symbol}` : `Added ${symbol}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Discover</h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Search stocks and add them to your watchlist.
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-9 pl-8 pr-8 text-sm"
          placeholder="Search symbol or company"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query ? (
          <button
            type="button"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground"
            onClick={() => setQuery("")}
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>

      {query.trim() ? (
        <section className="space-y-1.5">
          <h2 className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Results{searching ? "…" : ""}
          </h2>
          {searchError ? (
            <p className="text-xs text-muted-foreground">{searchError}</p>
          ) : liveResults.length === 0 ? (
            <p className="text-sm text-muted-foreground">No matching stocks found.</p>
          ) : (
            liveResults.map((quote) => (
              <ResultRow
                key={quote.symbol}
                symbol={quote.symbol}
                seedQuote={quote}
                watching={has(quote.symbol)}
                onToggle={() => toggleWatch(quote.symbol)}
              />
            ))
          )}
        </section>
      ) : (
        <>
          <Section title="Trending" symbols={TRENDING} onToggle={toggleWatch} has={has} />
          <Section title="Most followed" symbols={MOST_ACTIVE} onToggle={toggleWatch} has={has} />
          <Section title="Large caps" symbols={FOCUS} onToggle={toggleWatch} has={has} />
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
    <section className="space-y-1.5">
      <h2 className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      <div className="space-y-1.5">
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
  seedQuote,
  watching,
  onToggle,
}: {
  symbol: string;
  seedQuote?: StockQuote;
  watching: boolean;
  onToggle: () => void;
}) {
  const [quote, setQuote] = useState<StockQuote | null>(seedQuote ?? null);
  const [assessment, setAssessment] = useState<StockAssessment | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetchMarketAssessment(symbol);
        if (!cancelled) {
          setQuote(res.quote);
          setAssessment(res.assessment);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [symbol]);

  if (error && !quote) {
    return (
      <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
        {symbol}: {error}
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="h-14 animate-pulse rounded-lg border border-border bg-card" />
    );
  }

  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2">
      <Link
        href={`/stock/${symbol}`}
        className="flex min-w-0 flex-1 items-center gap-2.5"
      >
        <StockAvatar symbol={symbol} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {quote.symbol}
            <span className="ml-1.5 font-normal text-muted-foreground">
              {quote.name}
            </span>
          </p>
          <p className="text-xs tabular-nums text-muted-foreground">
            {formatCurrency(quote.price)}{" "}
            <SignedText value={quote.changePercent}>
              {formatPercent(quote.changePercent)}
            </SignedText>
          </p>
        </div>
      </Link>
      {assessment ? (
        <AssessmentBadge assessment={assessment.assessment} size="sm" />
      ) : null}
      <Button
        size="icon-xs"
        variant={watching ? "secondary" : "outline"}
        onClick={onToggle}
        aria-label={watching ? "Remove from watchlist" : "Add to watchlist"}
      >
        {watching ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
      </Button>
    </div>
  );
}
