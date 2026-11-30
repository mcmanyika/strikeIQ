"use client";

import type { SparklinePoint } from "@/types";
import { cn } from "@/lib/utils";

export function Sparkline({
  data,
  positive,
  className,
  width = 72,
  height = 28,
}: {
  data: SparklinePoint[];
  positive?: boolean;
  className?: string;
  width?: number;
  height?: number;
}) {
  if (data.length < 2) {
    return <div className={cn("bg-muted/50 rounded", className)} style={{ width, height }} />;
  }

  const values = data.map((d) => d.v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((d.v - min) / range) * (height - 4) - 2;
      return `${x},${y}`;
    })
    .join(" ");

  const stroke = positive === false ? "var(--bearish)" : positive ? "var(--bullish)" : "var(--muted-foreground)";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn("overflow-visible", className)}
      aria-hidden
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
