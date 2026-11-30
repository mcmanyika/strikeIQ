import { getDataMode, getMarketProvider } from "@/lib/providers/registry";
import { getDemoAssessment, getDemoQuote } from "@/lib/demo/stocks";
import { assessFromMarket } from "@/lib/signal-engine/from-market";
import { jsonError, symbolParamSchema } from "@/lib/validation/api";

/** Lightweight assessment without OpenAI — safe for watchlist cards. */
export async function GET(request: Request) {
  const symbolRaw = new URL(request.url).searchParams.get("symbol") ?? "";
  const parsed = symbolParamSchema.safeParse(symbolRaw);
  if (!parsed.success) return jsonError("Invalid symbol");
  const symbol = parsed.data.toUpperCase();

  try {
    if (getDataMode() === "demo") {
      const quote = getDemoQuote(symbol);
      const assessment = getDemoAssessment(symbol);
      if (!quote || !assessment) return jsonError("Not found", 404);
      return Response.json({ quote, assessment, mode: "demo" });
    }

    const market = getMarketProvider();
    const quote = await market.getQuote(symbol);
    if (!quote) return jsonError("Quote not found", 404);
    const bars = await market.getBars(symbol, "1M");
    const assessment = assessFromMarket(quote, bars);
    return Response.json({ quote, assessment, mode: "live" });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Assessment failed",
      502,
    );
  }
}
