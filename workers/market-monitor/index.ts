/**
 * Market monitor worker (scaffold).
 * Intended runtime: dedicated process with Redis + licensed market feeds.
 */
export function startMarketMonitor(): never {
  throw new Error(
    "market-monitor is not implemented yet. Configure REDIS_URL and MARKET_DATA_API_KEY first.",
  );
}
