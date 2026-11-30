import type {
  HoldingPeriod,
  OptionContract,
  OptionType,
  RankedContract,
  RiskPreference,
} from "@/types";

const HOLDING_TO_DTE: Record<HoldingPeriod, [number, number]> = {
  today: [1, 10],
  few_days: [5, 21],
  few_weeks: [14, 45],
  one_to_three_months: [30, 100],
};

export function rankLiveContracts(params: {
  contracts: OptionContract[];
  type: OptionType;
  budget: number;
  holdingPeriod: HoldingPeriod;
  risk: RiskPreference;
}): RankedContract[] {
  const { contracts, type, budget, holdingPeriod, risk } = params;
  const [minDte, maxDte] = HOLDING_TO_DTE[holdingPeriod];

  return contracts
    .filter(
      (c) =>
        c.type === type &&
        c.daysToExpiration >= minDte &&
        c.daysToExpiration <= maxDte,
    )
    .map((c) => {
      const estimatedCost = c.ask * c.multiplier;
      const maxAffordableQty = Math.floor(budget / estimatedCost);
      const breakEven =
        type === "CALL"
          ? Number((c.strike + c.ask).toFixed(2))
          : Number((c.strike - c.ask).toFixed(2));

      let score = 0;
      if (c.liquidity === "high") score += 30;
      else if (c.liquidity === "medium") score += 15;
      const spreadPct = (c.ask - c.bid) / Math.max(c.ask, 0.01);
      score += Math.max(0, 25 - spreadPct * 100);
      score += Math.min(20, c.volume / 50);
      score += Math.min(15, c.openInterest / 200);

      if (risk === "lower") {
        score += Math.abs(c.delta) > 0.45 && Math.abs(c.delta) < 0.7 ? 15 : 0;
        score -= c.impliedVolatility > 0.5 ? 10 : 0;
      } else if (risk === "aggressive") {
        score += Math.abs(c.delta) < 0.35 ? 15 : 0;
      } else {
        score += Math.abs(c.delta) > 0.35 && Math.abs(c.delta) < 0.6 ? 12 : 0;
      }

      if (maxAffordableQty < 1) score = -1;

      return {
        ...c,
        estimatedCost: Number(estimatedCost.toFixed(2)),
        maxAffordableQty,
        breakEven,
        maxLoss: Number(estimatedCost.toFixed(2)),
        riskExplanation:
          "All purchased options can lose their entire premium. Ranking is heuristic, not a recommendation.",
        _score: score,
      };
    })
    .filter((c) => c._score >= 0)
    .sort((a, b) => b._score - a._score)
    .slice(0, 12)
    .map((c) => {
      const { _score, ...rest } = c;
      void _score;
      return rest;
    });
}
