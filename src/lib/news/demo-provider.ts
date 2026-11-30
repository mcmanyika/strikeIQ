import type { NewsProvider } from "./types";

export const demoNewsProvider: NewsProvider = {
  async getHeadlines(symbol, limit = 5) {
    return [
      {
        id: `demo-${symbol}-1`,
        symbol,
        title: `${symbol} holds near recent levels as traders watch volume`,
        source: "StrikeIQ Demo",
        url: "#",
        publishedAt: "2026-11-30T14:00:00.000Z",
        summary:
          "Demo headline only. Connect NEWS_API_KEY and set DEMO_MODE=false for live news.",
        isDemo: true,
      },
      {
        id: `demo-${symbol}-2`,
        symbol,
        title: `Sector peers mixed; ${symbol} remains in focus`,
        source: "StrikeIQ Demo",
        url: "#",
        publishedAt: "2026-11-29T18:30:00.000Z",
        summary: "Simulated news context for educational walkthroughs.",
        isDemo: true,
      },
    ].slice(0, limit);
  },
};
