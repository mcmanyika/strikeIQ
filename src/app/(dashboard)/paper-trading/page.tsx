"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { usePaperTradingStore } from "@/stores/paper-trading-store";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function PaperTradingPage() {
  const balance = usePaperTradingStore((s) => s.balance);
  const positions = usePaperTradingStore((s) => s.positions);
  const closePosition = usePaperTradingStore((s) => s.closePosition);
  const reset = usePaperTradingStore((s) => s.reset);

  const open = positions.filter((p) => p.status === "open");
  const closed = positions.filter((p) => p.status === "closed");

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Paper trading
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Simulated options practice. Clearly labeled — not real investment
            returns.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            reset();
            toast.message("Paper account reset to $10,000");
          }}
        >
          Reset account
        </Button>
      </div>

      <div className="rounded-2xl border border-caution/30 bg-caution/10 p-4 text-sm">
        All positions are <strong>SIMULATED</strong>. Performance here is not
        actual investment performance.
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">Virtual balance</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">
          {formatCurrency(balance)}
        </p>
      </div>

      <section>
        <h2 className="mb-3 font-semibold">Open positions</h2>
        {open.length === 0 ? (
          <EmptyState
            title="No open simulated positions"
            description="Explore options on a stock page and open a paper trade."
            action={
              <Button render={<Link href="/discover" />}>Find a stock</Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {open.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {p.symbol} {p.type} {formatCurrency(p.strike)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {p.contracts} contract{p.contracts === 1 ? "" : "s"} · entry{" "}
                      {p.entryPrice.toFixed(2)} · exp {formatDate(p.expiration)}
                    </p>
                    <span className="mt-2 inline-block rounded-full bg-caution/15 px-2 py-0.5 text-[10px] font-semibold text-caution">
                      {p.label}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      closePosition(p.id, p.entryPrice * 0.85);
                      toast.success("Simulated position closed");
                    }}
                  >
                    Close (sim)
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {closed.length > 0 ? (
        <section>
          <h2 className="mb-3 font-semibold">Trade history</h2>
          <div className="space-y-2">
            {closed.map((p) => {
              const pnl =
                ((p.exitPrice ?? 0) - p.entryPrice) *
                p.multiplier *
                p.contracts;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-sm"
                >
                  <span>
                    {p.symbol} {p.type} {p.strike} · SIMULATED
                  </span>
                  <span
                    className={cn(
                      "font-medium tabular-nums",
                      pnl >= 0 ? "text-bullish" : "text-bearish",
                    )}
                  >
                    {formatCurrency(pnl, { signed: true })}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
