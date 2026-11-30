import { getOptionsProvider, getDataMode } from "@/lib/providers/registry";
import { rankContractsForBudget } from "@/lib/demo/options";
import { jsonError, symbolParamSchema } from "@/lib/validation/api";
import { z } from "zod";
import type { HoldingPeriod, OptionType, RiskPreference } from "@/types";

const querySchema = z.object({
  type: z.enum(["CALL", "PUT"]).default("CALL"),
  budget: z.coerce.number().positive().default(300),
  holding: z
    .enum(["today", "few_days", "few_weeks", "one_to_three_months"])
    .default("few_weeks"),
  risk: z.enum(["lower", "balanced", "aggressive"]).default("balanced"),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ symbol: string }> },
) {
  const { symbol: raw } = await context.params;
  const symbolParsed = symbolParamSchema.safeParse(raw);
  if (!symbolParsed.success) return jsonError("Invalid symbol");

  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    type: url.searchParams.get("type") ?? undefined,
    budget: url.searchParams.get("budget") ?? undefined,
    holding: url.searchParams.get("holding") ?? undefined,
    risk: url.searchParams.get("risk") ?? undefined,
  });
  if (!parsed.success) return jsonError(parsed.error.message);

  const symbol = symbolParsed.data.toUpperCase();
  const { type, budget, holding, risk } = parsed.data;

  try {
    if (getDataMode() === "demo") {
      const ranked = rankContractsForBudget({
        symbol,
        type: type as OptionType,
        budget,
        holdingPeriod: holding as HoldingPeriod,
        risk: risk as RiskPreference,
      });
      return Response.json({ symbol, contracts: ranked, mode: "demo" });
    }

    const chain = await getOptionsProvider().getChain(symbol, type as OptionType);
    // Reuse ranking heuristics against live contracts
    const { rankLiveContracts } = await import("@/lib/options-data/rank");
    const ranked = rankLiveContracts({
      contracts: chain,
      type: type as OptionType,
      budget,
      holdingPeriod: holding as HoldingPeriod,
      risk: risk as RiskPreference,
    });

    return Response.json({ symbol, contracts: ranked, mode: "live" });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Options request failed",
      502,
    );
  }
}
