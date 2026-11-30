"use client";

import { useMemo, useState } from "react";
import {
  buildPayoffSeries,
  calculateLongOptionPnL,
} from "@/lib/options/pnl";
import { getDemoQuote } from "@/lib/demo/stocks";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { OptionType } from "@/types";

export function PnLCalculator({
  symbol,
  initialType = "CALL",
  initialStrike,
  initialPremium,
}: {
  symbol: string;
  initialType?: OptionType;
  initialStrike?: number;
  initialPremium?: number;
}) {
  const quote = getDemoQuote(symbol);
  const defaultStrike = initialStrike ?? Number(((quote?.price ?? 100) * 1.02).toFixed(2));
  const defaultPremium = initialPremium ?? 1.25;

  const [type, setType] = useState<OptionType>(initialType);
  const [strike, setStrike] = useState(defaultStrike);
  const [premium, setPremium] = useState(defaultPremium);
  const [contracts, setContracts] = useState(1);
  const [stockPrice, setStockPrice] = useState(quote?.price ?? defaultStrike);

  const result = useMemo(
    () =>
      calculateLongOptionPnL({
        type,
        strike,
        premium,
        contracts,
        stockPrice,
        feesPerContract: 0.65,
      }),
    [type, strike, premium, contracts, stockPrice],
  );

  const series = useMemo(
    () =>
      buildPayoffSeries({
        type,
        strike,
        premium,
        contracts,
        centerPrice: quote?.price ?? strike,
      }),
    [type, strike, premium, contracts, quote?.price],
  );

  const minPnl = Math.min(...series.map((p) => p.pnl));
  const maxPnl = Math.max(...series.map((p) => p.pnl));
  const range = Math.max(Math.abs(minPnl), Math.abs(maxPnl), 1);
  const width = 320;
  const height = 140;

  const points = series
    .map((p, i) => {
      const x = (i / (series.length - 1)) * width;
      const y = height / 2 - (p.pnl / range) * (height / 2 - 8);
      return `${x},${y}`;
    })
    .join(" ");

  const zeroY = height / 2;

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">Profit & loss calculator</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Expiration payoff for a purchased {type}. Pre-expiration values can
        differ.
      </p>

      <div className="mt-4 flex gap-2">
        {(["CALL", "PUT"] as OptionType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium",
              type === t
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="strike">Strike</Label>
          <Input
            id="strike"
            type="number"
            value={strike}
            onChange={(e) => setStrike(Number(e.target.value))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="premium">Premium</Label>
          <Input
            id="premium"
            type="number"
            step="0.01"
            value={premium}
            onChange={(e) => setPremium(Number(e.target.value))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contracts">Contracts</Label>
          <Input
            id="contracts"
            type="number"
            min={1}
            value={contracts}
            onChange={(e) => setContracts(Math.max(1, Number(e.target.value)))}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Hypothetical stock price: {formatCurrency(stockPrice)}</Label>
          <Slider
            min={Math.max(0.5, (quote?.price ?? strike) * 0.7)}
            max={(quote?.price ?? strike) * 1.3}
            step={0.01}
            value={[stockPrice]}
            onValueChange={(v) => {
              const next = Array.isArray(v) ? v[0] : v;
              setStockPrice(Number(next));
            }}
          />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Metric label="Total premium" value={formatCurrency(result.totalPremiumPaid)} />
        <Metric label="Fees (est.)" value={formatCurrency(result.fees)} />
        <Metric label="Max loss" value={formatCurrency(result.maxLoss)} />
        <Metric label="Break-even" value={formatCurrency(result.breakEven)} />
        <Metric
          label="P/L at expiration"
          value={formatCurrency(result.profitAtExpiration, { signed: true })}
          tone={result.profitAtExpiration >= 0 ? "up" : "down"}
        />
        <Metric
          label="Return"
          value={formatPercent(result.percentReturn)}
          tone={result.percentReturn >= 0 ? "up" : "down"}
        />
      </div>

      <div className="mt-5 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="mx-auto w-full max-w-md"
          role="img"
          aria-label="Expiration payoff chart"
        >
          <line
            x1={0}
            x2={width}
            y1={zeroY}
            y2={zeroY}
            stroke="currentColor"
            className="text-border"
            strokeDasharray="4 4"
          />
          <polyline
            fill="none"
            stroke="currentColor"
            className="text-foreground"
            strokeWidth="2"
            points={points}
          />
        </svg>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          Expiration payoff only · Demo calculator
        </p>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "up" | "down";
}) {
  return (
    <div className="rounded-md bg-muted/40 px-2.5 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-sm font-semibold tabular-nums",
          tone === "up" && "text-foreground",
          tone === "down" && "text-muted-foreground",
        )}
      >
        {value}
      </p>
    </div>
  );
}
