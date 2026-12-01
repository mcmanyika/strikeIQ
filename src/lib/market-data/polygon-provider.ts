import "server-only";

import type { PriceBar, StockQuote } from "@/types";
import { getCached, polygonGet, setCache } from "./polygon-client";
import type { MarketDataProvider } from "./types";

const QUOTE_TTL_MS = Number(process.env.MARKET_DATA_QUOTE_TTL_MS ?? 30_000);
const PREV_CLOSE_TTL_MS = 60 * 60 * 1000;

/** Once snapshot returns 403, skip it for the rest of the process lifetime. */
let snapshotEntitled: boolean | null = null;

function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function rangeConfig(range: "1D" | "1W" | "1M" | "3M" | "1Y") {
  const end = new Date();
  const start = new Date(end);
  switch (range) {
    case "1D":
      // Intraday minutes when the plan allows; falls back cleanly if empty.
      start.setDate(end.getDate() - 2);
      return { multiplier: 5, timespan: "minute", start, end };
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
  status?: string;
};

type SnapshotRes = {
  status?: string;
  ticker?: {
    ticker?: string;
    todaysChange?: number;
    todaysChangePerc?: number;
    updated?: number;
    day?: {
      o?: number;
      h?: number;
      l?: number;
      c?: number;
      v?: number;
    };
    prevDay?: {
      c?: number;
      o?: number;
      h?: number;
      l?: number;
      v?: number;
    };
    lastTrade?: {
      p?: number;
      t?: number;
    };
    min?: {
      c?: number;
      o?: number;
      h?: number;
      l?: number;
      v?: number;
      t?: number;
    };
  };
};

function asBar(results: AggBar | AggBar[] | undefined): AggBar | null {
  if (!results) return null;
  return Array.isArray(results) ? (results[0] ?? null) : results;
}

const nameCacheKey = (ticker: string) => `name:${ticker}`;
const prevCloseCacheKey = (ticker: string) => `prevClose:${ticker}`;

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

async function getPreviousClose(ticker: string): Promise<{
  close: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  updatedAtMs: number;
} | null> {
  const cached = getCached<{
    close: number;
    open: number;
    high: number;
    low: number;
    volume: number;
    updatedAtMs: number;
  }>(prevCloseCacheKey(ticker));
  if (cached) return cached;

  const prev = await polygonGet<PrevRes>(
    `/v2/aggs/ticker/${ticker}/prev`,
    { adjusted: "true" },
    { ttlMs: PREV_CLOSE_TTL_MS },
  );
  const bar = asBar(prev.results);
  if (!bar) return null;

  const value = {
    close: bar.c,
    open: bar.o,
    high: bar.h,
    low: bar.l,
    volume: bar.v,
    updatedAtMs: bar.t,
  };
  setCache(prevCloseCacheKey(ticker), value, PREV_CLOSE_TTL_MS);
  return value;
}

function buildQuote(input: {
  ticker: string;
  name: string;
  price: number;
  previousClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  updatedAtMs: number;
  change?: number;
  changePercent?: number;
}): StockQuote {
  const previousClose = input.previousClose || input.price;
  const change =
    input.change ??
    Number((input.price - previousClose).toFixed(2));
  const changePercent =
    input.changePercent ??
    Number(
      (
        previousClose === 0
          ? 0
          : ((input.price - previousClose) / previousClose) * 100
      ).toFixed(2),
    );

  return {
    symbol: input.ticker,
    name: input.name,
    price: input.price,
    change,
    changePercent,
    previousClose,
    open: input.open,
    high: input.high,
    low: input.low,
    volume: input.volume,
    updatedAt: new Date(input.updatedAtMs).toISOString(),
    isDemo: false,
  };
}

async function quoteFromSnapshot(
  ticker: string,
  name: string,
): Promise<StockQuote | null> {
  if (snapshotEntitled === false) return null;

  try {
    const data = await polygonGet<SnapshotRes>(
      `/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}`,
      {},
      { ttlMs: QUOTE_TTL_MS, skipCache: false },
    );
    const snap = data.ticker;
    if (!snap) return null;

    snapshotEntitled = true;

    const price =
      snap.lastTrade?.p ??
      snap.min?.c ??
      snap.day?.c ??
      null;
    if (price == null) return null;

    const previousClose = snap.prevDay?.c ?? price;
    const updatedAtMs =
      (snap.lastTrade?.t != null
        ? Math.floor(snap.lastTrade.t / 1e6)
        : null) ??
      snap.min?.t ??
      snap.updated ??
      Date.now();

    return buildQuote({
      ticker,
      name,
      price,
      previousClose,
      open: snap.day?.o ?? previousClose,
      high: snap.day?.h ?? price,
      low: snap.day?.l ?? price,
      volume: snap.day?.v ?? 0,
      updatedAtMs,
      change: snap.todaysChange,
      changePercent: snap.todaysChangePerc,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (
      message.includes("(403)") ||
      message.includes("NOT_AUTHORIZED") ||
      message.includes("not entitled")
    ) {
      snapshotEntitled = false;
    }
    return null;
  }
}

async function quoteFromMinute(
  ticker: string,
  name: string,
): Promise<StockQuote | null> {
  const end = new Date();
  const start = new Date(end);
  start.setDate(end.getDate() - 3);

  const data = await polygonGet<AggsRes>(
    `/v2/aggs/ticker/${ticker}/range/1/minute/${ymd(start)}/${ymd(end)}`,
    {
      adjusted: "true",
      sort: "desc",
      limit: "1",
    },
    { ttlMs: QUOTE_TTL_MS },
  );

  const bar = data.results?.[0];
  if (!bar) return null;

  const prev = await getPreviousClose(ticker);
  const previousClose = prev?.close ?? bar.c;

  return buildQuote({
    ticker,
    name,
    price: bar.c,
    previousClose,
    open: prev?.open ?? bar.o,
    high: Math.max(prev?.high ?? bar.h, bar.h),
    low: Math.min(prev?.low ?? bar.l, bar.l),
    volume: prev?.volume ?? bar.v,
    updatedAtMs: bar.t,
  });
}

async function quoteFromPrevDay(
  ticker: string,
  name: string,
): Promise<StockQuote | null> {
  const prev = await getPreviousClose(ticker);
  if (!prev) return null;

  // Last completed session only — used when intraday endpoints are empty.
  return buildQuote({
    ticker,
    name,
    price: prev.close,
    previousClose: prev.close,
    open: prev.open,
    high: prev.high,
    low: prev.low,
    volume: prev.volume,
    updatedAtMs: prev.updatedAtMs,
    change: 0,
    changePercent: 0,
  });
}

export const polygonMarketDataProvider: MarketDataProvider = {
  async getQuote(symbol) {
    const ticker = symbol.toUpperCase();
    const quoteCacheKey = `quote:${ticker}`;
    const cachedQuote = getCached<StockQuote>(quoteCacheKey);
    if (cachedQuote) return cachedQuote;

    const cachedName = getCached<string>(nameCacheKey(ticker));
    const name = cachedName ?? ticker;
    if (!cachedName) {
      void getTickerName(ticker);
    }

    // 1) Snapshot / last trade when the plan allows (Starter+).
    // 2) Latest delayed minute bar on Basic (much fresher than /prev alone).
    // 3) Previous session close as last resort.
    const quote =
      (await quoteFromSnapshot(ticker, name)) ??
      (await quoteFromMinute(ticker, name)) ??
      (await quoteFromPrevDay(ticker, name));

    if (!quote) return null;
    setCache(quoteCacheKey, quote, QUOTE_TTL_MS);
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
      { ttlMs: range === "1D" ? QUOTE_TTL_MS : 300_000 },
    );

    let bars = (data.results ?? []).map(
      (bar): PriceBar => ({
        time: Math.floor(bar.t / 1000),
        open: bar.o,
        high: bar.h,
        low: bar.l,
        close: bar.c,
        volume: bar.v,
      }),
    );

    // If intraday is empty (weekend / entitlement), fall back to daily bars.
    if (range === "1D" && bars.length === 0) {
      const end = new Date();
      const start = new Date(end);
      start.setDate(end.getDate() - 10);
      const daily = await polygonGet<AggsRes>(
        `/v2/aggs/ticker/${ticker}/range/1/day/${ymd(start)}/${ymd(end)}`,
        { adjusted: "true", sort: "asc", limit: "15" },
        { ttlMs: 300_000 },
      );
      bars = (daily.results ?? []).map(
        (bar): PriceBar => ({
          time: Math.floor(bar.t / 1000),
          open: bar.o,
          high: bar.h,
          low: bar.l,
          close: bar.c,
          volume: bar.v,
        }),
      );
    }

    setCache(key, bars, range === "1D" ? QUOTE_TTL_MS : 300_000);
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
