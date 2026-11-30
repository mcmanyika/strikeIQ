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
    <div className="mx-auto w-full max-w-4xl space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Paper trading
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Simulated practice — not real investment returns.
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            reset();
            toast.message("Paper account reset to $10,000");
          }}
        >
          Reset
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        All positions are <span className="font-medium text-foreground">SIMULATED</span>.
      </div>

      <div className="rounded-lg border border-border bg-card px-3 py-2.5">
        <p className="text-[11px] text-muted-foreground">Virtual balance</p>
        <p className="mt-0.5 text-xl font-semibold tabular-nums">
          {formatCurrency(balance)}
        </p>
      </div>

      <section>
        <h2 className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Open
        </h2>
        {open.length === 0 ? (
          <EmptyState
            title="No open simulated positions"
            description="Explore options on a stock page and open a paper trade."
            action={
              <Button size="sm" render={<Link href="/discover" />}>
                Find a stock
              </Button>
            }
          />
        ) : (
          <div className="space-y-1.5">
            {open.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-border bg-card px-3 py-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      {p.symbol} {p.type} {formatCurrency(p.strike)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {p.contracts} contract{p.contracts === 1 ? "" : "s"} · entry{" "}
                      {p.entryPrice.toFixed(2)} · exp {formatDate(p.expiration)}
                    </p>
                    <span className="mt-1 inline-block rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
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
                    Close
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {closed.length > 0 ? (
        <section>
          <h2 className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            History
          </h2>
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {closed.map((p) => {
              const pnl =
                ((p.exitPrice ?? 0) - p.entryPrice) *
                p.multiplier *
                p.contracts;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 text-xs"
                >
                  <span className="text-muted-foreground">
                    {p.symbol} {p.type} {p.strike}
                  </span>
                  <span
                    className={cn(
                      "font-medium tabular-nums",
                      pnl >= 0 ? "text-foreground" : "text-muted-foreground",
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
