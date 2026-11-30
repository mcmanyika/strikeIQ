"use client";

import { useEffect, useMemo, useState } from "react";
import { DEMO_MODE } from "@/config/app";
import {
  getDemoAssessment,
  getDemoQuote,
} from "@/lib/demo/stocks";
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
  const [mode, setMode] = useState<"demo" | "live">(DEMO_MODE ? "demo" : "live");

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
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
          if (DEMO_MODE) {
            const demoRows = key.split(",").filter(Boolean).map((symbol) => ({
              symbol,
              quote: getDemoQuote(symbol),
              assessment: getDemoAssessment(symbol),
              error: null,
            }));
            if (!cancelled) {
              setRows(demoRows);
              setMode("demo");
              setLoading(false);
            }
            return;
          }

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
            setMode(data.mode === "live" ? "live" : "demo");
            setLoading(false);
          }
        } catch (err) {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : "Failed to load watchlist");
            setLoading(false);
          }
        }
      })();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [key]);

  const bySymbol = useMemo(() => {
    const map = new Map<string, WatchlistRow>();
    for (const row of rows) map.set(row.symbol, row);
    return map;
  }, [rows]);

  return { rows, bySymbol, loading, error, mode };
}
