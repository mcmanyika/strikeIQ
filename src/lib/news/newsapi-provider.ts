import "server-only";

import type { NewsProvider } from "./types";

export const newsApiProvider: NewsProvider = {
  async getHeadlines(symbol, limit = 5) {
    const key = process.env.NEWS_API_KEY;
    if (!key) throw new Error("NEWS_API_KEY is missing.");

    const url = new URL("https://newsapi.org/v2/everything");
    url.searchParams.set("q", symbol.toUpperCase());
    url.searchParams.set("language", "en");
    url.searchParams.set("sortBy", "publishedAt");
    url.searchParams.set("pageSize", String(Math.min(limit, 20)));
    url.searchParams.set("apiKey", key);

    const res = await fetch(url.toString(), { next: { revalidate: 300 } });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`NewsAPI request failed (${res.status}): ${body.slice(0, 240)}`);
    }

    type Payload = {
      articles?: Array<{
        title?: string;
        description?: string;
        url?: string;
        publishedAt?: string;
        source?: { name?: string };
      }>;
    };

    const data = (await res.json()) as Payload;
    return (data.articles ?? [])
      .filter((a) => a.title && a.url)
      .slice(0, limit)
      .map((a, i) => ({
        id: `${symbol}-${i}-${a.publishedAt ?? i}`,
        symbol: symbol.toUpperCase(),
        title: a.title!,
        source: a.source?.name ?? "News",
        url: a.url!,
        publishedAt: a.publishedAt ?? new Date().toISOString(),
        summary: a.description ?? "",
        isDemo: false,
      }));
  },
};
