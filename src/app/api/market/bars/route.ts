import { getMarketProvider } from "@/lib/providers/registry";
import {
  chartRangeSchema,
  jsonError,
  symbolParamSchema,
} from "@/lib/validation/api";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const symbol = symbolParamSchema.safeParse(params.get("symbol") ?? "");
  const range = chartRangeSchema.safeParse(params.get("range") ?? "1D");

  if (!symbol.success) {
    return jsonError(symbol.error.issues[0]?.message ?? "Invalid symbol");
  }
  if (!range.success) return jsonError("Invalid range");

  try {
    const bars = await getMarketProvider().getBars(
      symbol.data.toUpperCase(),
      range.data,
    );
    return Response.json({ symbol: symbol.data.toUpperCase(), range: range.data, bars });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Bars request failed",
      502,
    );
  }
}
