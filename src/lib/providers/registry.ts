import "server-only";

import type { MarketDataProvider } from "@/lib/market-data/types";
import { polygonMarketDataProvider } from "@/lib/market-data/polygon-provider";
import type { OptionsDataProvider } from "@/lib/options-data/types";
import { tradierOptionsProvider } from "@/lib/options-data/tradier-provider";
import type { NewsProvider } from "@/lib/news/types";
import { newsApiProvider } from "@/lib/news/newsapi-provider";
import type { AiAnalysisProvider } from "@/lib/ai/types";
import { openAiProvider } from "@/lib/ai/openai-provider";

export type DataMode = "live";

export function getDataMode(): DataMode {
  return "live";
}

export function getMarketProvider(): MarketDataProvider {
  if (!process.env.MARKET_DATA_API_KEY) {
    throw new Error(
      "MARKET_DATA_API_KEY is required. Demo market data is disabled.",
    );
  }
  return polygonMarketDataProvider;
}

export function getOptionsProvider(): OptionsDataProvider {
  if (!process.env.OPTIONS_DATA_API_KEY) {
    throw new Error(
      "OPTIONS_DATA_API_KEY is required. Demo options data is disabled.",
    );
  }
  return tradierOptionsProvider;
}

export function getNewsProvider(): NewsProvider {
  if (!process.env.NEWS_API_KEY) {
    throw new Error(
      "NEWS_API_KEY is required. Demo news is disabled.",
    );
  }
  return newsApiProvider;
}

export function getAiProvider(): AiAnalysisProvider {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY is required. Demo AI explanations are disabled.",
    );
  }
  return openAiProvider;
}

export function providerStatus() {
  return {
    mode: getDataMode(),
    marketData: Boolean(process.env.MARKET_DATA_API_KEY),
    optionsData: Boolean(process.env.OPTIONS_DATA_API_KEY),
    news: Boolean(process.env.NEWS_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY),
    firebaseAdmin: Boolean(
      process.env.FIREBASE_ADMIN_PROJECT_ID &&
        process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
        process.env.FIREBASE_ADMIN_PRIVATE_KEY,
    ),
  };
}
