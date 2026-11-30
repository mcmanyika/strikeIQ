import type { OptionType } from "@/types";

export interface PnLInput {
  type: OptionType;
  strike: number;
  premium: number;
  contracts: number;
  multiplier?: number;
  stockPrice: number;
  feesPerContract?: number;
}

export interface PnLResult {
  totalPremiumPaid: number;
  fees: number;
  maxLoss: number;
  breakEven: number;
  profitAtExpiration: number;
  percentReturn: number;
}

export function calculateLongOptionPnL(input: PnLInput): PnLResult {
  const multiplier = input.multiplier ?? 100;
  const feesPer = input.feesPerContract ?? 0;
  const fees = feesPer * input.contracts;
  const totalPremiumPaid = input.premium * multiplier * input.contracts;
  const maxLoss = totalPremiumPaid + fees;

  const intrinsic =
    input.type === "CALL"
      ? Math.max(input.stockPrice - input.strike, 0)
      : Math.max(input.strike - input.stockPrice, 0);

  const profitAtExpiration =
    (intrinsic - input.premium) * multiplier * input.contracts - fees;

  const breakEven =
    input.type === "CALL"
      ? input.strike + input.premium
      : input.strike - input.premium;

  const percentReturn =
    totalPremiumPaid === 0 ? 0 : (profitAtExpiration / totalPremiumPaid) * 100;

  return {
    totalPremiumPaid: Number(totalPremiumPaid.toFixed(2)),
    fees: Number(fees.toFixed(2)),
    maxLoss: Number(maxLoss.toFixed(2)),
    breakEven: Number(breakEven.toFixed(2)),
    profitAtExpiration: Number(profitAtExpiration.toFixed(2)),
    percentReturn: Number(percentReturn.toFixed(2)),
  };
}

export function buildPayoffSeries(params: {
  type: OptionType;
  strike: number;
  premium: number;
  contracts: number;
  multiplier?: number;
  centerPrice: number;
  points?: number;
}): { price: number; pnl: number }[] {
  const points = params.points ?? 41;
  const span = params.centerPrice * 0.25;
  const start = Math.max(0.5, params.centerPrice - span);
  const end = params.centerPrice + span;
  const step = (end - start) / (points - 1);
  const series: { price: number; pnl: number }[] = [];

  for (let i = 0; i < points; i++) {
    const price = Number((start + step * i).toFixed(2));
    const { profitAtExpiration } = calculateLongOptionPnL({
      type: params.type,
      strike: params.strike,
      premium: params.premium,
      contracts: params.contracts,
      multiplier: params.multiplier,
      stockPrice: price,
    });
    series.push({ price, pnl: profitAtExpiration });
  }

  return series;
}
