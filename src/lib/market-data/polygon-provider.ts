import "server-only";

import type { PriceBar, StockQuote } from "@/types";
import { getCached, polygonGet, setCache } from "./polygon-client";
import type { MarketDataProvider } from "./types";

function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Prefer daily aggs — free/basic plans often block snapshots + intraday. */
function rangeConfig(range: "1D" | "1W" | "1M" | "3M" | "1Y") {
  const end = new Date();
  const start = new Date(end);
  switch (range) {
    case "1D":
      start.setDate(end.getDate() - 5);
      return { multiplier: 1, timespan: "day", start, end };
    case "1W":
      start.setDate(end.getDate() - 7);
      return { multiplier: 1, timespan: "day", start, end };
    case "1M":
      start.setMonth(end.getMonth() - 1);
      return { multiplier: 1, timespan: "day", start, end };
    case "3M":
      start.setMonth(end.getMonth() - 3);
      return { multiplier: 1, timespan: "day", start, end };
    case "1Y":
      start.setFullYear(end.getFullYear() - 1);
      return { multiplier: 1, timespan: "week", start, end };
  }
}

type AggBar = {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
};

type PrevRes = {
  results?: AggBar | AggBar[];
};

type DetailsRes = {
  results?: { name?: string; ticker?: string };
};

type AggsRes = {
  results?: AggBar[];
};

function asBar(results: AggBar | AggBar[] | undefined): AggBar | null {
  if (!results) return null;
  return Array.isArray(results) ? (results[0] ?? null) : results;
}

const nameCacheKey = (ticker: string) => `name:${ticker}`;

async function getTickerName(ticker: string): Promise<string> {
  const cached = getCached<string>(nameCacheKey(ticker));
  if (cached) return cached;

  try {
    const details = await polygonGet<DetailsRes>(
      `/v3/reference/tickers/${ticker}`,
      {},
      { ttlMs: 24 * 60 * 60 * 1000 },
    );
    const name = details.results?.name ?? ticker;
    setCache(nameCacheKey(ticker), name, 24 * 60 * 60 * 1000);
    return name;
  } catch {
    return ticker;
  }
}

export const polygonMarketDataProvider: MarketDataProvider = {
  async getQuote(symbol) {
    const ticker = symbol.toUpperCase();
    const quoteCacheKey = `quote:${ticker}`;
    const cachedQuote = getCached<StockQuote>(quoteCacheKey);
    if (cachedQuote) return cachedQuote;

    // One market call only (prev day). Name comes from cache or the ticker itself
    // so watchlists don't burn a second request per symbol on free tiers.
    const prev = await polygonGet<PrevRes>(`/v2/aggs/ticker/${ticker}/prev`, {
      adjusted: "true",
    });
    const bar = asBar(prev.results);
    if (!bar) return null;

    const cachedName = getCached<string>(nameCacheKey(ticker));
    const name = cachedName ?? ticker;
    // Warm name cache in the background without blocking the quote response.
    if (!cachedName) {
      void getTickerName(ticker);
    }
    const price = bar.c;
    const previousClose = bar.o; // prev endpoint bar: use open as prior ref when only one bar
    // Prev aggregate is the previous session — change vs its open is a rough daily move.
    const change = Number((bar.c - bar.o).toFixed(2));
    const changePercent = Number((((bar.c - bar.o) / bar.o) * 100).toFixed(2));

    const quote: StockQuote = {
      symbol: ticker,
      name,
      price,
      change,
      changePercent,
      previousClose: previousClose || price,
      open: bar.o,
      high: bar.h,
      low: bar.l,
      volume: bar.v,
      updatedAt: new Date(bar.t).toISOString(),
      isDemo: false,
    };

    setCache(quoteCacheKey, quote, 120_000);
    return quote;
  },

  async getBars(symbol, range) {
    const ticker = symbol.toUpperCase();
    const cfg = rangeConfig(range);
    const key = `bars:${ticker}:${range}`;
    const cached = getCached<PriceBar[]>(key);
    if (cached) return cached;

    const data = await polygonGet<AggsRes>(
      `/v2/aggs/ticker/${ticker}/range/${cfg.multiplier}/${cfg.timespan}/${ymd(cfg.start)}/${ymd(cfg.end)}`,
      { adjusted: "true", sort: "asc", limit: "50000" },
      { ttlMs: 300_000 },
    );

    const bars = (data.results ?? []).map(
      (bar): PriceBar => ({
        time: Math.floor(bar.t / 1000),
        open: bar.o,
        high: bar.h,
        low: bar.l,
        close: bar.c,
        volume: bar.v,
      }),
    );
    setCache(key, bars, 300_000);
    return bars;
  },

  async search(query) {
    const q = query.trim();
    if (!q) return [];

    type SearchRes = {
      results?: Array<{
        ticker: string;
        name: string;
      }>;
    };

    const data = await polygonGet<SearchRes>(
      "/v3/reference/tickers",
      {
        search: q,
        active: "true",
        market: "stocks",
        limit: "8",
      },
      { ttlMs: 300_000 },
    );

    // Do not N+1 quote each search hit — return lightweight rows.
    return (data.results ?? []).map((item) => ({
      symbol: item.ticker,
      name: item.name,
      price: 0,
      change: 0,
      changePercent: 0,
      previousClose: 0,
      open: 0,
      high: 0,
      low: 0,
      volume: 0,
      updatedAt: new Date().toISOString(),
      isDemo: false,
    }));
  },
};
