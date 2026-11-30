import type { PriceBar, StockAssessment, StockQuote } from "@/types";
import { classifySignal, type ModuleScore } from "./index";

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
        notes: ["Based on delayed/previous-session quote data"],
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

/** Build an experimental assessment from live quote + bars. Not validated alpha. */
export function assessFromMarket(
  quote: StockQuote,
  bars: PriceBar[],
): StockAssessment {
  if (bars.length < 5) {
    return assessFromQuote(quote);
  }

  const closes = bars.map((b) => b.close);
  const last = closes[closes.length - 1] ?? quote.price;
  const prev = closes[closes.length - 2] ?? quote.previousClose;
  const sma =
    closes.slice(-20).reduce((a, b) => a + b, 0) /
    Math.min(20, closes.length);

  const momentum = ((last - prev) / prev) * 100;
  const aboveSma = last >= sma;

  const volumes = bars.map((b) => b.volume);
  const avgVol =
    volumes.slice(-20).reduce((a, b) => a + b, 0) /
    Math.min(20, volumes.length);
  const relVol = avgVol > 0 ? quote.volume / avgVol : 1;

  const technical: ModuleScore = {
    module: "technical",
    bullish: aboveSma ? 0.7 : 0.3,
    bearish: aboveSma ? 0.3 : 0.7,
    notes: [
      aboveSma
        ? "The stock is at or above its recent average price"
        : "The stock is below its recent average price",
    ],
  };

  const momentumVolume: ModuleScore = {
    module: "momentumVolume",
    bullish: momentum > 0 ? Math.min(0.9, 0.5 + momentum / 10) : 0.25,
    bearish: momentum < 0 ? Math.min(0.9, 0.5 + Math.abs(momentum) / 10) : 0.25,
    notes: [
      relVol > 1.2
        ? "Trading volume is elevated versus recent sessions"
        : "Volume is near typical levels",
      momentum > 0
        ? "Short-term price momentum is positive"
        : "Short-term price momentum is negative",
    ],
  };

  const marketDirection: ModuleScore = {
    module: "marketDirection",
    bullish: quote.changePercent >= 0 ? 0.55 : 0.4,
    bearish: quote.changePercent < 0 ? 0.55 : 0.4,
    notes: [
      quote.changePercent >= 0
        ? "Today's session is positive so far"
        : "Today's session is negative so far",
    ],
  };

  // Without live options/news/earnings feeds in this path, keep those modules neutral.
  const neutral = (module: ModuleScore["module"], note: string): ModuleScore => ({
    module,
    bullish: 0.5,
    bearish: 0.5,
    notes: [note],
  });

  return classifySignal({
    symbol: quote.symbol,
    modules: [
      technical,
      momentumVolume,
      marketDirection,
      neutral("optionsActivity", "Options activity module awaiting live options feed"),
      neutral("newsSentiment", "News sentiment applied separately by the AI explainer"),
      neutral("earningsCatalysts", "Earnings catalyst calendar not connected yet"),
    ],
    dataFresh: !quote.isDemo,
    liquidityOk: quote.volume > 1000,
  });
}
