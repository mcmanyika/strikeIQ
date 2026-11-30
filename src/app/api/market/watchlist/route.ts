import { getDataMode, getMarketProvider } from "@/lib/providers/registry";
import {
  getDemoAssessment,
  getDemoQuote,
} from "@/lib/demo/stocks";
import { assessFromQuote } from "@/lib/signal-engine/from-market";
import { jsonError } from "@/lib/validation/api";
import type { StockAssessment, StockQuote } from "@/types";

export type WatchlistRow = {
  symbol: string;
  quote: StockQuote | null;
  assessment: StockAssessment | null;
  error: string | null;
};

/**
 * Batch watchlist loader — sequential provider calls so free-tier
 * rate limits (~5/min) are respected.
 */
export async function GET(request: Request) {
  const symbolsParam = new URL(request.url).searchParams.get("symbols") ?? "";
  const symbols = symbolsParam
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 25);

  if (symbols.length === 0) {
    return jsonError("Pass symbols as a comma-separated list");
  }

  const rows: WatchlistRow[] = [];

  try {
    if (getDataMode() === "demo") {
      for (const symbol of symbols) {
        rows.push({
          symbol,
          quote: getDemoQuote(symbol),
          assessment: getDemoAssessment(symbol),
          error: null,
        });
      }
      return Response.json({ mode: "demo", rows });
    }

    const market = getMarketProvider();

    for (const symbol of symbols) {
      try {
        const quote = await market.getQuote(symbol);
        if (!quote) {
          rows.push({
            symbol,
            quote: null,
            assessment: null,
            error: "Quote not found",
          });
          continue;
        }

        // Watchlist uses quote-only assessment to stay within free-tier quotas.
        // Full bar-based analysis runs on the stock detail page.
        const assessment = assessFromQuote(quote);
        rows.push({ symbol, quote, assessment, error: null });
      } catch (error) {
        rows.push({
          symbol,
          quote: null,
          assessment: null,
          error:
            error instanceof Error ? error.message : "Failed to load symbol",
        });
      }
    }

    return Response.json({ mode: "live", rows });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Watchlist request failed",
      502,
    );
  }
}
