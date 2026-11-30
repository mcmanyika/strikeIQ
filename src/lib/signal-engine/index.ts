import { SIGNAL_MODEL_VERSION, SIGNAL_WEIGHTS } from "@/config/app";
import type { Assessment, SetupStatus, StockAssessment } from "@/types";

export interface ModuleScore {
  module: keyof typeof SIGNAL_WEIGHTS;
  bullish: number;
  bearish: number;
  notes: string[];
}

export interface SignalEngineInput {
  symbol: string;
  modules: ModuleScore[];
  dataFresh: boolean;
  liquidityOk: boolean;
  conflictThreshold?: number;
}

/**
 * Experimental quantitative classifier.
 * Weights are configurable research assumptions — not validated for live trading.
 */
export function classifySignal(input: SignalEngineInput): StockAssessment {
  if (!input.dataFresh) {
    return base(input.symbol, "WAIT", "INSUFFICIENT_DATA", null, [
      "Market data is stale or unavailable",
    ], ["Analysis paused until fresh data arrives"]);
  }

  if (!input.liquidityOk) {
    return base(input.symbol, "WAIT", "INSUFFICIENT_DATA", null, [
      "Liquidity appears insufficient for a clear options setup",
    ], ["Wide spreads can erase edge"]);
  }

  let bullish = 0;
  let bearish = 0;
  const reasons: string[] = [];
  const risks: string[] = [];

  for (const mod of input.modules) {
    const weight = SIGNAL_WEIGHTS[mod.module];
    bullish += mod.bullish * weight;
    bearish += mod.bearish * weight;
    reasons.push(...mod.notes.slice(0, 1));
  }

  const conflictThreshold = input.conflictThreshold ?? 0.15;
  const edge = bullish - bearish;
  const strength = Math.round(Math.min(100, Math.abs(edge) * 100));

  if (Math.abs(edge) < conflictThreshold) {
    return base(
      input.symbol,
      "WAIT",
      "AWAITING_CONFIRMATION",
      strength,
      reasons.length
        ? reasons.slice(0, 4)
        : ["Signals conflict or lack a clear directional edge"],
      ["No trade is required when conditions are unclear"],
    );
  }

  if (edge > 0) {
    return base(
      input.symbol,
      "CALL",
      strength >= 70 ? "CONDITIONS_MET" : "DEVELOPING",
      strength,
      reasons.slice(0, 5),
      risks.length ? risks : ["Setup strength is not a probability of profit"],
    );
  }

  return base(
    input.symbol,
    "PUT",
    strength >= 70 ? "CONDITIONS_MET" : "DEVELOPING",
    strength,
    reasons.slice(0, 5),
    risks.length ? risks : ["Setup strength is not a probability of profit"],
  );
}

function base(
  symbol: string,
  assessment: Assessment,
  status: SetupStatus,
  strength: number | null,
  reasons: string[],
  risks: string[],
): StockAssessment {
  return {
    symbol,
    assessment,
    status,
    strength,
    summary:
      assessment === "WAIT"
        ? "No clear directional setup — waiting is appropriate."
        : assessment === "CALL"
          ? "Constructive upside conditions are present in the model."
          : "Constructive downside conditions are present in the model.",
    reasons,
    risks,
    dataTimestamp: new Date().toISOString(),
    isDemo: true,
    modelVersion: SIGNAL_MODEL_VERSION,
  };
}
