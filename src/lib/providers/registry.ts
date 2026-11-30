import "server-only";

import { DEMO_MODE } from "@/config/app";
import { demoMarketDataProvider } from "@/lib/market-data/demo-provider";
import type { MarketDataProvider } from "@/lib/market-data/types";
import { polygonMarketDataProvider } from "@/lib/market-data/polygon-provider";
import type { OptionsDataProvider } from "@/lib/options-data/types";
import { demoOptionsProvider } from "@/lib/options-data/demo-provider";
import { tradierOptionsProvider } from "@/lib/options-data/tradier-provider";
import type { NewsProvider } from "@/lib/news/types";
import { demoNewsProvider } from "@/lib/news/demo-provider";
import { newsApiProvider } from "@/lib/news/newsapi-provider";
import type { AiAnalysisProvider } from "@/lib/ai/types";
import { demoAiProvider } from "@/lib/ai/demo-provider";
import { openAiProvider } from "@/lib/ai/openai-provider";

export type DataMode = "demo" | "live";

export function getDataMode(): DataMode {
  return DEMO_MODE ? "demo" : "live";
}

export function getMarketProvider(): MarketDataProvider {
  if (getDataMode() === "demo") return demoMarketDataProvider;
  if (!process.env.MARKET_DATA_API_KEY) {
    throw new Error(
      "MARKET_DATA_API_KEY is required when DEMO_MODE=false. Refusing silent demo fallback.",
    );
  }
  return polygonMarketDataProvider;
}

export function getOptionsProvider(): OptionsDataProvider {
  if (getDataMode() === "demo") return demoOptionsProvider;
  if (!process.env.OPTIONS_DATA_API_KEY) {
    throw new Error(
      "OPTIONS_DATA_API_KEY is required when DEMO_MODE=false. Refusing silent demo fallback.",
    );
  }
  return tradierOptionsProvider;
}

export function getNewsProvider(): NewsProvider {
  if (getDataMode() === "demo") return demoNewsProvider;
  if (!process.env.NEWS_API_KEY) {
    throw new Error(
      "NEWS_API_KEY is required when DEMO_MODE=false. Refusing silent demo fallback.",
    );
  }
  return newsApiProvider;
}

export function getAiProvider(): AiAnalysisProvider {
  if (getDataMode() === "demo") return demoAiProvider;
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY is required when DEMO_MODE=false. Refusing silent demo fallback.",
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
