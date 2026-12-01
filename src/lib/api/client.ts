"use client";

import type {
  IndicatorSnapshot,
  PriceBar,
  RiskAssessment,
  StockAssessment,
  StockQuote,
} from "@/types";
import type { AiAnalysisResponse } from "@/lib/ai/schemas";
import type { NewsArticle } from "@/lib/news/types";
import type { RankedContract } from "@/types";
import type { OptionsActivitySummary } from "@/lib/signal-engine/context-modules";

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      typeof data?.error === "string" ? data.error : `Request failed (${res.status})`,
    );
  }
  return data as T;
}

export function fetchQuote(symbol: string) {
  return getJson<StockQuote>(
    `/api/market/quote?symbol=${encodeURIComponent(symbol)}`,
  );
}

export function fetchBars(symbol: string, range: string) {
  return getJson<{ bars: PriceBar[] }>(
    `/api/market/bars?symbol=${encodeURIComponent(symbol)}&range=${encodeURIComponent(range)}`,
  );
}

export function fetchSearch(query: string) {
  return getJson<{ results: StockQuote[] }>(
    `/api/market/search?q=${encodeURIComponent(query)}`,
  );
}

export function fetchMarketAssessment(symbol: string) {
  return getJson<{
    quote: StockQuote;
    assessment: StockAssessment;
    mode: "demo" | "live";
  }>(`/api/market/assessment?symbol=${encodeURIComponent(symbol)}`);
}

export function fetchAnalysis(symbol: string, experience?: string | null) {
  const params = new URLSearchParams();
  if (experience) params.set("experience", experience);
  const qs = params.toString();
  return getJson<{
    quote?: StockQuote;
    assessment: StockAssessment;
    explanation: AiAnalysisResponse;
    news: NewsArticle[];
    indicators?: IndicatorSnapshot | null;
    optionsActivity?: OptionsActivitySummary | null;
    risk?: RiskAssessment | null;
    mode: "demo" | "live";
  }>(`/api/analysis/${encodeURIComponent(symbol)}${qs ? `?${qs}` : ""}`);
}

export function fetchOptions(params: {
  symbol: string;
  type: string;
  budget: number;
  holding: string;
  risk: string;
}) {
  const qs = new URLSearchParams({
    type: params.type,
    budget: String(params.budget),
    holding: params.holding,
    risk: params.risk,
  });
  return getJson<{ contracts: RankedContract[]; mode: "demo" | "live" }>(
    `/api/options/${encodeURIComponent(params.symbol)}?${qs}`,
  );
}

export function fetchProviderHealth() {
  return getJson<{
    ok: boolean;
    providers: {
      mode: "demo" | "live";
      marketData: boolean;
      optionsData: boolean;
      news: boolean;
      openai: boolean;
      firebaseAdmin: boolean;
    };
  }>("/api/health");
}
