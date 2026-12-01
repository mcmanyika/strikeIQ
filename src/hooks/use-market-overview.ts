"use client";

import { useEffect, useState } from "react";
import type { MarketIndex } from "@/types";

export function useMarketOverview() {
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/market/overview");
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            typeof data?.error === "string"
              ? data.error
              : `Overview failed (${res.status})`,
          );
        }
        if (!cancelled) {
          setIndices((data.indices as MarketIndex[]) ?? []);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setIndices([]);
          setError(err instanceof Error ? err.message : "Overview failed");
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { indices, loading, error };
}
