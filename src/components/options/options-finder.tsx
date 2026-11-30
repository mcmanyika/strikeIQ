"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_MODE } from "@/config/app";
import { fetchOptions } from "@/lib/api/client";
import { rankContractsForBudget } from "@/lib/demo/options";
import { getDemoAssessment, getDemoQuote } from "@/lib/demo/stocks";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { usePaperTradingStore } from "@/stores/paper-trading-store";
import { cn } from "@/lib/utils";
import type {
  HoldingPeriod,
  OptionType,
  RankedContract,
  RiskPreference,
} from "@/types";

const BUDGETS = [100, 300, 500, 1000];

export function OptionsFinder({
  symbol,
  initialType = "CALL",
}: {
  symbol: string;
  initialType?: OptionType;
}) {
  const upper = symbol.toUpperCase();
  const demoQuote = getDemoQuote(upper);
  const assessment = getDemoAssessment(upper);
  const openPosition = usePaperTradingStore((s) => s.openPosition);

  const [step, setStep] = useState(0);
  const [budget, setBudget] = useState(300);
  const [customBudget, setCustomBudget] = useState("");
  const [holding, setHolding] = useState<HoldingPeriod>("few_weeks");
  const [risk, setRisk] = useState<RiskPreference>("balanced");
  const [type, setType] = useState<OptionType>(initialType);
  const [compare, setCompare] = useState<string[]>([]);
  const [contracts, setContracts] = useState<RankedContract[]>([]);
  const [loadingContracts, setLoadingContracts] = useState(false);
  const [contractsError, setContractsError] = useState<string | null>(null);

  const effectiveBudget = customBudget ? Number(customBudget) : budget;
  const compared = contracts.filter((c) => compare.includes(c.id));

  useEffect(() => {
    if (step < 3) return;
    let cancelled = false;

    async function load() {
      setLoadingContracts(true);
      setContractsError(null);
      try {
        if (DEMO_MODE) {
          const ranked = rankContractsForBudget({
            symbol: upper,
            type,
            budget: effectiveBudget,
            holdingPeriod: holding,
            risk,
          });
          if (!cancelled) setContracts(ranked);
          return;
        }
        const res = await fetchOptions({
          symbol: upper,
          type,
          budget: effectiveBudget,
          holding,
          risk,
        });
        if (!cancelled) setContracts(res.contracts);
      } catch (error) {
        if (!cancelled) {
          setContracts([]);
          setContractsError(
            error instanceof Error ? error.message : "Options request failed",
          );
        }
      } finally {
        if (!cancelled) setLoadingContracts(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [step, upper, type, effectiveBudget, holding, risk]);

  if (DEMO_MODE && !demoQuote) {
    return (
      <EmptyState
        title="Symbol not available"
        description="Demo options chains are available for the sample stock universe."
        action={
          <Button render={<Link href="/discover" />}>Discover stocks</Button>
        }
      />
    );
  }

  function toggleCompare(id: string) {
    setCompare((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast.message("You can compare up to three contracts");
        return prev;
      }
      return [...prev, id];
    });
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href={`/stock/${upper}`} className="hover:underline">
            {demoQuote?.name ?? upper} ({upper})
          </Link>
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          Options finder
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Budget-based discovery using demo contract data. All purchased options
          can lose their entire premium.
        </p>
        {assessment ? (
          <div className="mt-3">
            <AssessmentBadge assessment={assessment.assessment} size="sm" />
          </div>
        ) : null}
      </div>

      <div className="flex gap-1.5">
        {["Budget", "Holding", "Risk", "Contracts"].map((label, i) => (
          <div
            key={label}
            className={cn(
              "h-1 flex-1 rounded-full",
              i <= step ? "bg-foreground" : "bg-muted",
            )}
          />
        ))}
      </div>

      {step === 0 ? (
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">How much are you willing to spend?</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <Button
                key={b}
                variant={budget === b && !customBudget ? "default" : "outline"}
                onClick={() => {
                  setBudget(b);
                  setCustomBudget("");
                }}
              >
                {formatCurrency(b)}
              </Button>
            ))}
          </div>
          <Input
            className="mt-4"
            type="number"
            min={1}
            placeholder="Custom amount"
            value={customBudget}
            onChange={(e) => setCustomBudget(e.target.value)}
          />
          <div className="mt-4 flex gap-2">
            <div className="flex rounded-lg border border-border p-1">
              {(["CALL", "PUT"] as OptionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium",
                    type === t
                      ? "bg-foreground text-background"
                      : "text-muted-foreground",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <Button
              className="flex-1"
              disabled={!(effectiveBudget > 0)}
              onClick={() => setStep(1)}
            >
              Continue
            </Button>
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">
            How long are you planning to hold this trade?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Holding period is your plan — it is not the same as contract
            expiration.
          </p>
          <div className="mt-4 space-y-2">
            {(
              [
                ["today", "Today"],
                ["few_days", "A few days"],
                ["few_weeks", "A few weeks"],
                ["one_to_three_months", "One to three months"],
              ] as [HoldingPeriod, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setHolding(id)}
                className={cn(
                  "w-full rounded-xl border px-4 py-3 text-left",
                  holding === id
                    ? "border-foreground bg-accent"
                    : "border-border",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setStep(0)}>
              Back
            </Button>
            <Button className="flex-1" onClick={() => setStep(2)}>
              Continue
            </Button>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Risk preference</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            All purchased options can lose their entire premium.
          </p>
          <div className="mt-4 space-y-2">
            {(
              [
                ["lower", "Lower relative risk"],
                ["balanced", "Balanced"],
                ["aggressive", "Aggressive"],
              ] as [RiskPreference, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setRisk(id)}
                className={cn(
                  "w-full rounded-xl border px-4 py-3 text-left",
                  risk === id
                    ? "border-foreground bg-accent"
                    : "border-border",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button className="flex-1" onClick={() => setStep(3)}>
              Find contracts
            </Button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">
              Contracts within {formatCurrency(effectiveBudget)}
            </h2>
            <Button variant="outline" size="sm" onClick={() => setStep(0)}>
              Change filters
            </Button>
          </div>

          {loadingContracts ? (
            <p className="text-sm text-muted-foreground">Loading contracts…</p>
          ) : contractsError ? (
            <EmptyState
              title="Options data unavailable"
              description={contractsError}
            />
          ) : contracts.length === 0 ? (
            <EmptyState
              title="No suitable contracts found"
              description="Try a larger budget, a different holding period, or the other option type."
            />
          ) : (
            <div className="space-y-3">
              {contracts.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-border bg-card p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {c.type} {formatCurrency(c.strike)} ·{" "}
                        {formatDate(c.expiration)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {c.daysToExpiration} days to expiration · Liquidity{" "}
                        {c.liquidity}
                      </p>
                    </div>
                    <AssessmentBadge
                      assessment={c.type}
                      size="sm"
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Est. cost</p>
                      <p className="font-medium tabular-nums">
                        {formatCurrency(c.estimatedCost)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Bid / Ask</p>
                      <p className="font-medium tabular-nums">
                        {c.bid.toFixed(2)} / {c.ask.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Max qty</p>
                      <p className="font-medium tabular-nums">
                        {c.maxAffordableQty}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Break-even</p>
                      <p className="font-medium tabular-nums">
                        {formatCurrency(c.breakEven)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Max loss per contract ≈ {formatCurrency(c.maxLoss)}.{" "}
                    {c.riskExplanation}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleCompare(c.id)}
                    >
                      {compare.includes(c.id) ? "Remove compare" : "Compare"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      render={
                        <Link
                          href={`/stock/${upper}/options?calc=1&type=${c.type}&strike=${c.strike}&premium=${c.ask}&exp=${c.expiration}`}
                        />
                      }
                    >
                      P&L calculator
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        const result = openPosition({
                          symbol: upper,
                          type: c.type,
                          strike: c.strike,
                          premium: c.ask,
                          contracts: 1,
                          expiration: c.expiration,
                        });
                        if (!result.ok) toast.error(result.error);
                        else {
                          toast.success("Simulated paper trade opened");
                        }
                      }}
                    >
                      Paper trade 1
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {compared.length > 0 ? (
            <div className="rounded-2xl border border-border bg-card p-4">
              <h3 className="font-semibold">Compare ({compared.length}/3)</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="pb-2 font-medium">Contract</th>
                      <th className="pb-2 font-medium">Cost</th>
                      <th className="pb-2 font-medium">Break-even</th>
                      <th className="pb-2 font-medium">DTE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compared.map((c) => (
                      <tr key={c.id} className="border-t border-border">
                        <td className="py-2">
                          {c.type} {c.strike}
                        </td>
                        <td className="py-2 tabular-nums">
                          {formatCurrency(c.estimatedCost)}
                        </td>
                        <td className="py-2 tabular-nums">
                          {formatCurrency(c.breakEven)}
                        </td>
                        <td className="py-2 tabular-nums">
                          {c.daysToExpiration}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          <p className="text-xs text-muted-foreground">
            We do not automatically allocate your entire budget. Demo contracts
            only.
          </p>
        </section>
      ) : null}
    </div>
  );
}
