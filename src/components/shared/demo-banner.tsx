"use client";

import { FlaskConical } from "lucide-react";
import { DEMO_MODE } from "@/config/app";

export function DemoBanner() {
  if (!DEMO_MODE) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b border-caution/30 bg-caution/15 px-3 py-1.5 text-xs text-caution sm:text-sm"
    >
      <FlaskConical className="size-3.5 shrink-0" aria-hidden />
      <span>
        <strong className="font-medium">Demo Data</strong>
        {" — "}
        Prices, options, and signals are simulated for exploration.
      </span>
    </div>
  );
}
