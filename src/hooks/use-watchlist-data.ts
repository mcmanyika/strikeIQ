"use client";

import { useEffect, useMemo, useState } from "react";
import type { StockAssessment, StockQuote } from "@/types";

export type WatchlistRow = {
  symbol: string;
  quote: StockQuote | null;
  assessment: StockAssessment | null;
  error: string | null;
};

export function useWatchlistData(symbols: string[]) {
  const key = useMemo(
    () =>
      [...symbols]
        .map((s) => s.toUpperCase())
        .sort()
        .join(","),
    [symbols],
  );

  const [rows, setRows] = useState<WatchlistRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"live">("live");

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      if (!key) {
        if (!cancelled) {
          setRows([]);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/market/watchlist?symbols=${encodeURIComponent(key)}`,
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            typeof data?.error === "string"
              ? data.error
              : `Watchlist failed (${res.status})`,
          );
        }
        if (!cancelled) {
          setRows(data.rows as WatchlistRow[]);
          setMode("live");
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load watchlist");
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [key]);

  const bySymbol = useMemo(() => {
    const map = new Map<string, WatchlistRow>();
    for (const row of rows) map.set(row.symbol, row);
    return map;
  }, [rows]);

  return { rows, bySymbol, loading, error, mode };
}
