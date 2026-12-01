import {
  getAiProvider,
  getDataMode,
  getMarketProvider,
  getNewsProvider,
} from "@/lib/providers/registry";
import { assessFromMarket } from "@/lib/signal-engine/from-market";
import { earningsHintFromNews } from "@/lib/signal-engine/context-modules";
import { loadOptionsActivitySummary } from "@/lib/options-data/activity-summary";
import { getDemoAssessment, getDemoQuote } from "@/lib/demo/stocks";
import { jsonError, symbolParamSchema } from "@/lib/validation/api";
import type { RiskAssessment } from "@/types";

function buildRisk(input: {
  indicators: { atr: number | null; relativeVolume: number | null } | null;
  price: number;
  earningsHint: string | null;
  conflicting: boolean;
}): RiskAssessment {
  const atrPct =
    input.indicators?.atr && input.price > 0
      ? input.indicators.atr / input.price
      : null;
  const volatility =
    atrPct == null ? "medium" : atrPct > 0.03 ? "high" : atrPct < 0.015 ? "low" : "medium";
  const relativeRisk =
    input.earningsHint || volatility === "high" ? "higher" : volatility === "low" ? "lower" : "moderate";

  return {
    relativeRisk,
    volatility,
    upcomingEarnings: input.earningsHint,
    marketUncertainty: input.earningsHint ? "high" : "medium",
    liquidityConcerns: (input.indicators?.relativeVolume ?? 1) < 0.5,
    conflictingIndicators: input.conflicting,
  };
}

export async function GET(
  request: Request,
  context: { params: Promise<{ symbol: string }> },
) {
  const { symbol: raw } = await context.params;
  const parsed = symbolParamSchema.safeParse(raw);
  if (!parsed.success) return jsonError("Invalid symbol");

  const symbol = parsed.data.toUpperCase();
  const experience = new URL(request.url).searchParams.get("experience");
  const experienceLevel =
    experience === "beginner" ||
    experience === "intermediate" ||
    experience === "advanced"
      ? experience
      : "beginner";

  try {
    if (getDataMode() === "demo") {
      const assessment = getDemoAssessment(symbol);
      const quote = getDemoQuote(symbol);
      if (!assessment || !quote) {
        return jsonError("Symbol not in demo universe", 404);
      }
      const [news, optionsActivity] = await Promise.all([
        getNewsProvider().getHeadlines(symbol, 5),
        loadOptionsActivitySummary(symbol),
      ]);
      const explanation = await getAiProvider().explain({
        quote,
        assessment,
        news,
        experienceLevel,
        optionsActivity,
        earningsHint: earningsHintFromNews(news),
      });
      const earningsHint = earningsHintFromNews(news);
      return Response.json({
        quote,
        assessment,
        explanation,
        news,
        indicators: null,
        optionsActivity,
        risk: buildRisk({
          indicators: null,
          price: quote.price,
          earningsHint,
          conflicting: assessment.assessment === "WAIT",
        }),
        mode: "demo",
      });
    }

    const market = getMarketProvider();
    const quote = await market.getQuote(symbol);
    if (!quote) return jsonError("Quote not found", 404);

    const [bars, news, optionsActivity] = await Promise.all([
      market.getBars(symbol, "1M"),
      getNewsProvider().getHeadlines(symbol, 5),
      loadOptionsActivitySummary(symbol),
    ]);

    const { assessment, indicators } = assessFromMarket(quote, bars, {
      news,
      options: optionsActivity,
    });

    const earningsHint = earningsHintFromNews(news);
    const explanation = await getAiProvider().explain({
      quote,
      assessment,
      news,
      experienceLevel,
      indicators,
      optionsActivity,
      earningsHint,
    });

    return Response.json({
      quote,
      assessment,
      explanation,
      news,
      indicators,
      optionsActivity,
      risk: buildRisk({
        indicators,
        price: quote.price,
        earningsHint,
        conflicting: assessment.assessment === "WAIT",
      }),
      mode: "live",
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Analysis failed",
      502,
    );
  }
}
