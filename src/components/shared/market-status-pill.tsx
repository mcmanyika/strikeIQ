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
  const isActive = status === "open" || status === "pre" || status === "after";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        isOpen
          ? "border-bullish/30 bg-bullish/15 text-bullish"
          : isActive
            ? "border-caution/30 bg-caution/15 text-caution"
            : "border-border bg-muted text-muted-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          isOpen ? "bg-bullish" : isActive ? "bg-caution" : "bg-muted-foreground",
        )}
      />
      {formatMarketStatus(status)}
    </span>
  );
}
