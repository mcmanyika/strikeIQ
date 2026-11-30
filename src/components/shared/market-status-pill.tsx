"use client";

import { useEffect, useState } from "react";
import {
  formatMarketStatus,
  getMarketStatus,
} from "@/lib/market-data/market-status";
import type { MarketStatus } from "@/types";
import { cn } from "@/lib/utils";

export function MarketStatusPill({ className }: { className?: string }) {
  const [status, setStatus] = useState<MarketStatus>("closed");

  useEffect(() => {
    const sync = () => setStatus(getMarketStatus());
    const timeout = window.setTimeout(sync, 0);
    const interval = window.setInterval(sync, 60_000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  const isOpen = status === "open";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium",
        isOpen
          ? "border-bullish/30 bg-bullish/15 text-bullish"
          : "border-border text-muted-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          isOpen ? "bg-bullish" : "bg-muted-foreground/50",
        )}
      />
      {formatMarketStatus(status)}
    </span>
  );
}
