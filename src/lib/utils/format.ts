function formatCompactUsd(abs: number): string {
  // Deterministic compact formatting — Intl compact notation can differ
  // between Node and browsers (e.g. $19.10K vs $19.1K) and break hydration.
  if (abs >= 1_000_000_000) {
    return `$${(abs / 1_000_000_000).toFixed(2).replace(/\.?0+$/, "")}B`;
  }
  if (abs >= 1_000_000) {
    return `$${(abs / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `$${(abs / 1_000).toFixed(2).replace(/\.?0+$/, "")}K`;
  }
  return `$${abs.toFixed(2)}`;
}

export function formatCurrency(
  value: number,
  options?: { compact?: boolean; signed?: boolean },
): string {
  const abs = Math.abs(value);
  const formatted = options?.compact
    ? formatCompactUsd(abs)
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
      }).format(abs);

  if (options?.signed) {
    if (value > 0) return `+${formatted}`;
    if (value < 0) return `-${formatted}`;
  } else if (value < 0) {
    return `-${formatted}`;
  }
  return formatted;
}

export function formatPercent(value: number, signed = true): string {
  const formatted = `${Math.abs(value).toFixed(2)}%`;
  if (!signed) return formatted;
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `-${formatted}`;
  return formatted;
}

/** Green for gains, red for losses — use on any signed +/- value. */
export function signedToneClass(value: number): string {
  if (value > 0) return "text-bullish";
  if (value < 0) return "text-bearish";
  return "text-muted-foreground";
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatRelativeTime(iso: string, nowMs?: number): string {
  const then = new Date(iso).getTime();
  // Avoid Date.now() during prerender — callers should pass now after mount.
  if (nowMs == null) {
    return formatDateTime(iso);
  }
  const diffSec = Math.round((then - nowMs) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const abs = Math.abs(diffSec);
  if (abs < 60) return rtf.format(diffSec, "second");
  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, "minute");
  const diffHr = Math.round(diffMin / 60);
  if (Math.abs(diffHr) < 24) return rtf.format(diffHr, "hour");
  return rtf.format(Math.round(diffHr / 24), "day");
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}
