import { getMarketProvider } from "@/lib/providers/registry";
import { assessFromQuote } from "@/lib/signal-engine/from-market";
import { jsonError, symbolParamSchema } from "@/lib/validation/api";

/** Lightweight quote + assessment (no bars, no OpenAI) for fast first paint. */
export async function GET(request: Request) {
  const symbolRaw = new URL(request.url).searchParams.get("symbol") ?? "";
  const parsed = symbolParamSchema.safeParse(symbolRaw);
  if (!parsed.success) return jsonError("Invalid symbol");
  const symbol = parsed.data.toUpperCase();

  try {
    const market = getMarketProvider();
    const quote = await market.getQuote(symbol);
    if (!quote) return jsonError("Quote not found", 404);
    const assessment = assessFromQuote(quote);
    return Response.json({ quote, assessment, mode: "live" });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Assessment failed",
      502,
    );
  }
}
