import type {
  HoldingPeriod,
  OptionContract,
  OptionType,
  RankedContract,
  RiskPreference,
} from "@/types";
import { getDemoQuote } from "./stocks";

function daysFromNow(days: number): string {
  const d = new Date(Date.UTC(2026, 10, 30));
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function buildChain(symbol: string, type: OptionType): OptionContract[] {
  const quote = getDemoQuote(symbol);
  if (!quote) return [];

  const expirations = [7, 14, 30, 60, 90];
  const strikeOffsets =
    type === "CALL"
      ? [-0.05, -0.02, 0, 0.02, 0.05, 0.08]
      : [0.08, 0.05, 0.02, 0, -0.02, -0.05];

  const contracts: OptionContract[] = [];

  for (const dte of expirations) {
    for (const offset of strikeOffsets) {
      const strike = Number((quote.price * (1 + offset)).toFixed(2));
      const intrinsic =
        type === "CALL"
          ? Math.max(quote.price - strike, 0)
          : Math.max(strike - quote.price, 0);
      const timeValue = Math.max(0.15, quote.price * 0.012 * Math.sqrt(dte / 30));
      const mid = Number((intrinsic + timeValue).toFixed(2));
      const spread = Math.max(0.02, mid * 0.04);
      const bid = Number(Math.max(0.01, mid - spread / 2).toFixed(2));
      const ask = Number((mid + spread / 2).toFixed(2));
      const moneyness = Math.abs(offset);
      const delta =
        type === "CALL"
          ? Number((0.5 - offset * 4).toFixed(2))
          : Number((-0.5 - offset * 4).toFixed(2));

      contracts.push({
        id: `${symbol}-${type}-${strike}-${dte}`,
        symbol: `${symbol}${daysFromNow(dte).replace(/-/g, "")}${type[0]}${Math.round(strike * 1000)}`,
        underlying: symbol,
        type,
        strike,
        expiration: daysFromNow(dte),
        daysToExpiration: dte,
        bid,
        ask,
        mid,
        last: mid,
        volume: Math.floor(800 / (1 + moneyness * 10) + dte),
        openInterest: Math.floor(2500 / (1 + moneyness * 8) + dte * 10),
        impliedVolatility: Number((0.28 + moneyness + dte / 400).toFixed(2)),
        delta: Math.max(-0.95, Math.min(0.95, delta)),
        theta: Number((-mid * 0.03).toFixed(3)),
        gamma: Number((0.02 / (1 + moneyness * 5)).toFixed(3)),
        vega: Number((mid * 0.08).toFixed(3)),
        multiplier: 100,
        liquidity:
          moneyness <= 0.02 && dte <= 45
            ? "high"
            : moneyness <= 0.05
              ? "medium"
              : "low",
        isDemo: true,
      });
    }
  }

  return contracts;
}

export function getDemoOptionChain(
  symbol: string,
  type?: OptionType,
): OptionContract[] {
  if (type) return buildChain(symbol.toUpperCase(), type);
  return [
    ...buildChain(symbol.toUpperCase(), "CALL"),
    ...buildChain(symbol.toUpperCase(), "PUT"),
  ];
}

const HOLDING_TO_DTE: Record<HoldingPeriod, [number, number]> = {
  today: [1, 10],
  few_days: [5, 21],
  few_weeks: [14, 45],
  one_to_three_months: [30, 100],
};

export function rankContractsForBudget(params: {
  symbol: string;
  type: OptionType;
  budget: number;
  holdingPeriod: HoldingPeriod;
  risk: RiskPreference;
}): RankedContract[] {
  const { symbol, type, budget, holdingPeriod, risk } = params;
  const [minDte, maxDte] = HOLDING_TO_DTE[holdingPeriod];
  const chain = getDemoOptionChain(symbol, type).filter(
    (c) => c.daysToExpiration >= minDte && c.daysToExpiration <= maxDte,
  );

  const ranked = chain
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

      const riskExplanation =
        "All purchased options can lose their entire premium. This ranking is educational demo data, not a recommendation.";

      return {
        ...c,
        estimatedCost: Number(estimatedCost.toFixed(2)),
        maxAffordableQty,
        breakEven,
        maxLoss: Number(estimatedCost.toFixed(2)),
        riskExplanation,
        _score: score,
      };
    })
    .filter((c) => c._score >= 0 && c.maxAffordableQty >= 1)
    .sort((a, b) => b._score - a._score)
    .slice(0, 12)
    .map((contract) => {
      const { _score, ...rest } = contract;
      void _score;
      return rest;
    });

  return ranked;
}
