import "server-only";

/**
 * Free Massive/Polygon plans are typically ~5 requests/minute.
 * Serialize + space requests, and cache responses so the watchlist
 * does not stampede the API.
 */

const BASE = "https://api.polygon.io";
const MIN_INTERVAL_MS = Number(process.env.MARKET_DATA_MIN_INTERVAL_MS ?? 13_000);
const CACHE_TTL_MS = Number(process.env.MARKET_DATA_CACHE_TTL_MS ?? 120_000);

type CacheEntry = {
  expiresAt: number;
  value: unknown;
};

const cache = new Map<string, CacheEntry>();
let queue: Promise<void> = Promise.resolve();
let lastRequestAt = 0;

function apiKey(): string {
  const key = process.env.MARKET_DATA_API_KEY;
  if (!key) throw new Error("MARKET_DATA_API_KEY is missing.");
  return key;
}

function cacheKey(path: string, params: Record<string, string>): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return `${path}?${sorted}`;
}

export function getCached<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.value as T;
}

export function setCache(key: string, value: unknown, ttlMs = CACHE_TTL_MS) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

async function waitForSlot() {
  const now = Date.now();
  const wait = Math.max(0, MIN_INTERVAL_MS - (now - lastRequestAt));
  if (wait > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  lastRequestAt = Date.now();
}

export async function polygonGet<T>(
  path: string,
  params: Record<string, string> = {},
  options?: { ttlMs?: number; skipCache?: boolean },
): Promise<T> {
  const key = cacheKey(path, params);
  if (!options?.skipCache) {
    const cached = getCached<T>(key);
    if (cached != null) return cached;
  }

  const run = queue.then(async () => {
    // Re-check cache after waiting in queue (another request may have filled it)
    if (!options?.skipCache) {
      const cached = getCached<T>(key);
      if (cached != null) return cached;
    }

    await waitForSlot();

    const url = new URL(`${BASE}${path}`);
    url.searchParams.set("apiKey", apiKey());
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }

    const res = await fetch(url.toString(), {
      cache: "no-store",
    });

    if (res.status === 429) {
      const body = await res.text();
      // Back off and surface a clear error; caller can retry later from cache/UI
      lastRequestAt = Date.now() + 30_000;
      throw new Error(
        `Polygon/Massive rate limit hit (429). Free plans allow ~5 requests/minute. Wait a moment and refresh. ${body.slice(0, 120)}`,
      );
    }

    if (!res.ok) {
      const body = await res.text();
      throw new Error(
        `Polygon/Massive request failed (${res.status}): ${body.slice(0, 240)}`,
      );
    }

    const data = (await res.json()) as T;
    setCache(key, data, options?.ttlMs);
    return data;
  });

  // Keep queue alive even if this request fails
  queue = run.then(
    () => undefined,
    () => undefined,
  );

  return run;
}
