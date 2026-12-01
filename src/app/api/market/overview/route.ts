import { getMarketProvider } from "@/lib/providers/registry";
import { jsonError } from "@/lib/validation/api";
import type { MarketIndex } from "@/types";

const INDEX_MAP: { symbol: string; name: string }[] = [
  { symbol: "SPY", name: "S&P 500" },
  { symbol: "QQQ", name: "NASDAQ" },
  { symbol: "DIA", name: "Dow Jones" },
  { symbol: "IWM", name: "Russell 2000" },
];

export async function GET() {
  try {
    const market = getMarketProvider();
    const rows: MarketIndex[] = [];

    for (const idx of INDEX_MAP) {
      try {
        const quote = await market.getQuote(idx.symbol);
        if (!quote) continue;
        rows.push({
          symbol: idx.symbol,
          name: idx.name,
          price: quote.price,
          changePercent: quote.changePercent,
          sentiment:
            quote.changePercent > 0.2
              ? "bullish"
              : quote.changePercent < -0.2
                ? "bearish"
                : "neutral",
        });
      } catch {
        // Skip individual failures so one ticker can't blank the strip.
      }
    }

    if (rows.length === 0) {
      return jsonError("Unable to load market overview quotes", 502);
    }

    return Response.json({ mode: "live", indices: rows });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Overview failed",
      502,
    );
  }
}
