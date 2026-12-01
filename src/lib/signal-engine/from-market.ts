import type {
  IndicatorSnapshot,
  PriceBar,
  StockAssessment,
  StockQuote,
} from "@/types";
import type { NewsArticle } from "@/lib/news/types";
import { classifySignal, type ModuleScore } from "./index";
import { computeIndicators } from "./indicators";
import {
  scoreEarningsCatalysts,
  scoreNewsSentiment,
  scoreOptionsActivity,
  type OptionsActivitySummary,
} from "./context-modules";

export type MarketAssessmentContext = {
  news?: NewsArticle[];
  options?: OptionsActivitySummary | null;
};

export type MarketAssessmentResult = {
  assessment: StockAssessment;
  indicators: IndicatorSnapshot;
};

/** Lightweight quote-only assessment for watchlists (saves API quota). */
export function assessFromQuote(quote: StockQuote): StockAssessment {
  const bullish = quote.changePercent > 0.4;
  const bearish = quote.changePercent < -0.4;

  return classifySignal({
    symbol: quote.symbol,
    modules: [
      {
        module: "momentumVolume",
        bullish: bullish ? 0.7 : bearish ? 0.3 : 0.5,
        bearish: bearish ? 0.7 : bullish ? 0.3 : 0.5,
        notes: [
          quote.changePercent >= 0
            ? "Today's available session move is positive"
            : "Today's available session move is negative",
        ],
      },
      {
        module: "technical",
        bullish: 0.5,
        bearish: 0.5,
        notes: ["Full technical confirmation needs the stock detail chart"],
      },
      {
        module: "marketDirection",
        bullish: quote.changePercent >= 0 ? 0.55 : 0.45,
        bearish: quote.changePercent < 0 ? 0.55 : 0.45,
        notes: ["Based on latest available quote (may be delayed by plan)"],
      },
      {
        module: "optionsActivity",
        bullish: 0.5,
        bearish: 0.5,
        notes: ["Options activity not loaded on watchlist"],
      },
      {
        module: "newsSentiment",
        bullish: 0.5,
        bearish: 0.5,
        notes: ["News sentiment applied on the detail page"],
      },
      {
        module: "earningsCatalysts",
        bullish: 0.5,
        bearish: 0.5,
        notes: ["Earnings calendar not connected on watchlist"],
      },
    ],
    dataFresh: !quote.isDemo,
    liquidityOk: quote.volume > 0,
    conflictThreshold: 0.12,
  });
}

function scoreTechnical(
  quote: StockQuote,
  bars: PriceBar[],
  indicators: IndicatorSnapshot,
): ModuleScore {
  const closes = bars.map((b) => b.close);
  const last = closes[closes.length - 1] ?? quote.price;
  const sma20 =
    closes.slice(-20).reduce((a, b) => a + b, 0) /
    Math.min(20, closes.length);
  const aboveSma = last >= sma20;
  const rsi = indicators.rsi;
  const macdHist = indicators.macd?.histogram ?? 0;

  let bullish = aboveSma ? 0.62 : 0.38;
  let bearish = aboveSma ? 0.38 : 0.62;
  const notes: string[] = [
    aboveSma
      ? "Price is at or above its 20-session average"
      : "Price is below its 20-session average",
  ];

  if (rsi != null) {
    if (rsi >= 70) {
      bullish = Math.min(bullish, 0.45);
      bearish = Math.max(bearish, 0.6);
      notes.push(`RSI is elevated (${rsi}) — stretched upside risk`);
    } else if (rsi <= 30) {
      bullish = Math.max(bullish, 0.6);
      bearish = Math.min(bearish, 0.45);
      notes.push(`RSI is depressed (${rsi}) — stretched downside`);
    } else {
      notes.push(`RSI is mid-range (${rsi})`);
    }
  }

  if (indicators.macd) {
    if (macdHist > 0) {
      bullish = Math.min(0.9, bullish + 0.08);
      notes.push("MACD histogram is positive");
    } else if (macdHist < 0) {
      bearish = Math.min(0.9, bearish + 0.08);
      notes.push("MACD histogram is negative");
    }
  }

  if (indicators.sma50 != null) {
    if (last >= indicators.sma50) {
      bullish = Math.min(0.9, bullish + 0.05);
      notes.push("Price holds above the 50-session average");
    } else {
      bearish = Math.min(0.9, bearish + 0.05);
      notes.push("Price is below the 50-session average");
    }
  }

  return { module: "technical", bullish, bearish, notes: notes.slice(0, 3) };
}

function scoreMomentumVolume(
  quote: StockQuote,
  bars: PriceBar[],
  indicators: IndicatorSnapshot,
): ModuleScore {
  const closes = bars.map((b) => b.close);
  const last = closes[closes.length - 1] ?? quote.price;
  const prev = closes[closes.length - 2] ?? quote.previousClose;
  const momentum = ((last - prev) / prev) * 100;
  const relVol = indicators.relativeVolume ?? 1;

  const bullish =
    momentum > 0 ? Math.min(0.9, 0.5 + momentum / 10 + (relVol > 1.2 ? 0.08 : 0)) : 0.25;
  const bearish =
    momentum < 0
      ? Math.min(0.9, 0.5 + Math.abs(momentum) / 10 + (relVol > 1.2 ? 0.08 : 0))
      : 0.25;

  return {
    module: "momentumVolume",
    bullish,
    bearish,
    notes: [
      relVol > 1.2
        ? "Trading volume is elevated versus recent sessions"
        : "Volume is near typical levels",
      momentum > 0
        ? "Short-term price momentum is positive"
        : "Short-term price momentum is negative",
    ],
  };
}

/**
 * Build an experimental assessment from live quote + bars + optional context.
 * Not validated alpha — research output only.
 */
export function assessFromMarket(
  quote: StockQuote,
  bars: PriceBar[],
  context: MarketAssessmentContext = {},
): MarketAssessmentResult {
  const news = context.news ?? [];
  const options = context.options ?? null;

  const indicators = computeIndicators(bars, {
    putCallRatio: options?.putCallRatio,
    impliedVolatility: options?.avgIv,
    sessionVolume: quote.volume,
  });

  if (bars.length < 5) {
    return {
      assessment: assessFromQuote(quote),
      indicators,
    };
  }

  const marketDirection: ModuleScore = {
    module: "marketDirection",
    bullish: quote.changePercent >= 0 ? 0.58 : 0.4,
    bearish: quote.changePercent < 0 ? 0.58 : 0.4,
    notes: [
      quote.changePercent >= 0
        ? "Today's session is positive so far"
        : "Today's session is negative so far",
    ],
  };

  const assessment = classifySignal({
    symbol: quote.symbol,
    modules: [
      scoreTechnical(quote, bars, indicators),
      scoreMomentumVolume(quote, bars, indicators),
      marketDirection,
      scoreOptionsActivity(options),
      scoreNewsSentiment(news),
      scoreEarningsCatalysts(news),
    ],
    dataFresh: !quote.isDemo,
    liquidityOk: quote.volume > 1000,
  });

  // Attach earnings-aware risk when headlines suggest an event.
  if (
    news.some((n) =>
      /\b(earnings|eps|guidance)\b/i.test(`${n.title} ${n.summary}`),
    )
  ) {
    assessment.risks = [
      "Earnings-related headlines raise event risk for options premiums",
      ...assessment.risks,
    ].slice(0, 5);
  }

  return { assessment, indicators };
}
