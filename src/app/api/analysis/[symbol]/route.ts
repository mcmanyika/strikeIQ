import {
  getAiProvider,
  getDataMode,
  getMarketProvider,
  getNewsProvider,
} from "@/lib/providers/registry";
import { assessFromMarket } from "@/lib/signal-engine/from-market";
import { getDemoAssessment, getDemoQuote } from "@/lib/demo/stocks";
import { jsonError, symbolParamSchema } from "@/lib/validation/api";

export async function GET(
  request: Request,
  context: { params: Promise<{ symbol: string }> },
) {
  const { symbol: raw } = await context.params;
  const parsed = symbolParamSchema.safeParse(raw);
  if (!parsed.success) return jsonError("Invalid symbol");

  const symbol = parsed.data.toUpperCase();
  const experience = new URL(request.url).searchParams.get("experience");

  try {
    if (getDataMode() === "demo") {
      const assessment = getDemoAssessment(symbol);
      const quote = getDemoQuote(symbol);
      if (!assessment || !quote) {
        return jsonError("Symbol not in demo universe", 404);
      }
      const news = await getNewsProvider().getHeadlines(symbol, 5);
      const explanation = await getAiProvider().explain({
        quote,
        assessment,
        news,
        experienceLevel:
          experience === "beginner" ||
          experience === "intermediate" ||
          experience === "advanced"
            ? experience
            : "beginner",
      });
      return Response.json({
        quote,
        assessment,
        explanation,
        news,
        mode: "demo",
      });
    }

    const market = getMarketProvider();
    const quote = await market.getQuote(symbol);
    if (!quote) return jsonError("Quote not found", 404);

    // Bars + headlines in parallel, then AI explain.
    const [bars, news] = await Promise.all([
      market.getBars(symbol, "1M"),
      getNewsProvider().getHeadlines(symbol, 5),
    ]);
    const assessment = assessFromMarket(quote, bars);
    const explanation = await getAiProvider().explain({
      quote,
      assessment,
      news,
      experienceLevel:
        experience === "beginner" ||
        experience === "intermediate" ||
        experience === "advanced"
          ? experience
          : "beginner",
    });

    return Response.json({
      quote,
      assessment,
      explanation,
      news,
      mode: "live",
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Analysis failed",
      502,
    );
  }
}
