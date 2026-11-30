"use client";

import { DEMO_MODE } from "@/config/app";

export function DemoBanner() {
  if (!DEMO_MODE) return null;

  return (
    <div
      role="status"
      className="border-b border-border bg-muted px-3 py-1 text-center text-[11px] text-muted-foreground"
    >
      Demo data — prices and signals are simulated
    </div>
  );
}
