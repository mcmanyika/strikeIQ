"use client";

import { useEffect, useState } from "react";
import { DEMO_MODE } from "@/config/app";
import { fetchAnalysis, fetchMarketAssessment } from "@/lib/api/client";
import {
  getDemoAssessment,
  getDemoBars,
  getDemoIndicators,
  getDemoPriceLevels,
  getDemoQuote,
  getDemoRisk,
} from "@/lib/demo/stocks";
import type { AiAnalysisResponse } from "@/lib/ai/schemas";
import type { NewsArticle } from "@/lib/news/types";
import type {
  IndicatorSnapshot,
  PriceBar,
  PriceLevels,
  RiskAssessment,
  StockAssessment,
  StockQuote,
} from "@/types";
import { usePreferencesStore } from "@/stores/preferences-store";

type State = {
  loading: boolean;
  enriching: boolean;
  error: string | null;
  mode: "demo" | "live";
  quote: StockQuote | null;
  assessment: StockAssessment | null;
  explanation: AiAnalysisResponse | null;
  news: NewsArticle[];
  levels: PriceLevels | null;
  risk: RiskAssessment | null;
  indicators: IndicatorSnapshot | null;
  bars: PriceBar[];
};

const empty: State = {
  loading: true,
  enriching: false,
  error: null,
  mode: DEMO_MODE ? "demo" : "live",
  quote: null,
  assessment: null,
  explanation: null,
  news: [],
  levels: null,
  risk: null,
  indicators: null,
  bars: [],
};

export function useStockData(
  symbol: string,
  range: "1D" | "1W" | "1M" | "3M" | "1Y" = "1D",
) {
  const experience = usePreferencesStore((s) => s.experience);
  const [state, setState] = useState<State>(empty);

  useEffect(() => {
    let cancelled = false;
    const upper = symbol.toUpperCase();

    async function load() {
      setState({ ...empty, loading: true });

      try {
        if (DEMO_MODE) {
          const quote = getDemoQuote(upper);
          const assessment = getDemoAssessment(upper);
          if (!quote || !assessment) {
            if (!cancelled) {
              setState((s) => ({
                ...s,
                loading: false,
                error: "Symbol not found in demo universe",
                quote: null,
                assessment: null,
              }));
            }
            return;
          }
          if (!cancelled) {
            setState({
              loading: false,
              enriching: false,
              error: null,
              mode: "demo",
              quote,
              assessment,
              explanation: {
                symbol: upper,
                assessment: assessment.assessment,
                status: assessment.status,
                summary: assessment.summary,
                reasons: assessment.reasons,
                risks: assessment.risks,
                dataTimestamp: assessment.dataTimestamp,
                isDemo: true,
              },
              news: [],
              levels: getDemoPriceLevels(upper),
              risk: getDemoRisk(upper),
              indicators: getDemoIndicators(upper),
              bars: getDemoBars(upper, range),
            });
          }
          return;
        }

        // Phase 1: lightweight quote + assessment so the page paints fast.
        const fast = await fetchMarketAssessment(upper);
        if (cancelled) return;

        setState({
          loading: false,
          enriching: true,
          error: null,
          mode: "live",
          quote: fast.quote,
          assessment: fast.assessment,
          explanation: null,
          news: [],
          levels: null,
          risk: null,
          indicators: null,
          bars: [],
        });

        // Phase 2: AI explanation only. Chart loads its own bars to avoid
        // stacking rate-limited market calls on the critical path.
        const analysis = await fetchAnalysis(upper, experience).catch(() => null);

        if (cancelled) return;

        setState((s) => ({
          ...s,
          enriching: false,
          explanation: analysis?.explanation ?? null,
          news: analysis?.news ?? [],
          assessment: analysis?.assessment ?? s.assessment,
          quote: analysis?.quote ?? s.quote,
          indicators: analysis?.indicators ?? s.indicators,
          risk: analysis?.risk ?? s.risk,
        }));
      } catch (error) {
        if (!cancelled) {
          setState((s) => ({
            ...s,
            loading: false,
            enriching: false,
            error:
              error instanceof Error
                ? error.message
                : "Failed to load market data",
          }));
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [symbol, range, experience]);

  return state;
}
