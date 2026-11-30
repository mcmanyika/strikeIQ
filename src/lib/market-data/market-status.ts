import type { MarketStatus } from "@/types";

/** US equity regular session helpers (Eastern Time). Demo-aware. */
const HOLIDAYS_2026 = new Set([
  "2026-01-01",
  "2026-01-19",
  "2026-02-16",
  "2026-04-03",
  "2026-05-25",
  "2026-06-19",
  "2026-07-03",
  "2026-09-07",
  "2026-11-26",
  "2026-12-25",
]);

const EARLY_CLOSE = new Set(["2026-11-27", "2026-12-24"]);

function easternParts(date: Date) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  });
  const parts = Object.fromEntries(
    fmt.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour === "24" ? "0" : parts.hour),
    minute: Number(parts.minute),
    weekday: parts.weekday,
  };
}

export function getMarketStatus(now = new Date()): MarketStatus {
  const { dateKey, hour, minute, weekday } = easternParts(now);
  if (HOLIDAYS_2026.has(dateKey)) return "holiday";
  if (weekday === "Sat" || weekday === "Sun") return "closed";

  const mins = hour * 60 + minute;
  const open = 9 * 60 + 30;
  const close = EARLY_CLOSE.has(dateKey) ? 13 * 60 : 16 * 60;
  const pre = 4 * 60;
  const afterEnd = 20 * 60;

  if (mins >= open && mins < close) return "open";
  if (mins >= pre && mins < open) return "pre";
  if (mins >= close && mins < afterEnd) return "after";
  return "closed";
}

export function formatMarketStatus(status: MarketStatus): string {
  switch (status) {
    case "open":
      return "Market Open";
    case "pre":
      return "Pre-Market";
    case "after":
      return "After Hours";
    case "holiday":
      return "Market Holiday";
    default:
      return "Market Closed";
  }
}

export function getGreeting(now = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      hour12: false,
    }).format(now),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
