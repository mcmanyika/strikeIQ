import { getMarketProvider } from "@/lib/providers/registry";
import { jsonError, symbolParamSchema } from "@/lib/validation/api";

export async function GET(request: Request) {
  const symbol = new URL(request.url).searchParams.get("symbol") ?? "";
  const parsed = symbolParamSchema.safeParse(symbol);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid symbol");

  try {
    const quote = await getMarketProvider().getQuote(parsed.data.toUpperCase());
    if (!quote) return jsonError("Quote not found", 404);
    return Response.json(quote);
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Market data request failed",
      502,
    );
  }
}
