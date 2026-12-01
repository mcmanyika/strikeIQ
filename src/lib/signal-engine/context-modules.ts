import type { OptionContract } from "@/types";
import type { NewsArticle } from "@/lib/news/types";
import type { ModuleScore } from "./index";

const BULLISH_WORDS =
  /\b(beat|beats|surge|surges|rally|rallies|upgrade|upgraded|record|growth|bullish|soar|soars|jump|jumps|outperform)\b/i;
const BEARISH_WORDS =
  /\b(miss|misses|slash|slashes|downgrade|downgraded|probe|lawsuit|fraud|bearish|plunge|plunges|cut|cuts|layoff|bankruptcy|warning)\b/i;
const EARNINGS_WORDS =
  /\b(earnings|eps|guidance|quarterly results|fiscal|q[1-4]\b|report(s|ed|ing)? results)\b/i;

export type OptionsActivitySummary = {
  callVolume: number;
  putVolume: number;
  putCallRatio: number | null;
  avgIv: number | null;
  sampleSize: number;
  available: boolean;
};

export function summarizeOptionsActivity(
  contracts: OptionContract[],
): OptionsActivitySummary {
  let callVolume = 0;
  let putVolume = 0;
  let ivSum = 0;
  let ivCount = 0;

  for (const c of contracts) {
    if (c.type === "CALL") callVolume += c.volume;
    else putVolume += c.volume;
    if (c.impliedVolatility > 0) {
      ivSum += c.impliedVolatility;
      ivCount += 1;
    }
  }

  const total = callVolume + putVolume;
  return {
    callVolume,
    putVolume,
    putCallRatio: callVolume > 0 ? Number((putVolume / callVolume).toFixed(2)) : null,
    avgIv: ivCount > 0 ? Number((ivSum / ivCount).toFixed(4)) : null,
    sampleSize: contracts.length,
    available: total > 0 || contracts.length > 0,
  };
}

export function scoreOptionsActivity(
  summary: OptionsActivitySummary | null,
): ModuleScore {
  if (!summary?.available) {
    return {
      module: "optionsActivity",
      bullish: 0.5,
      bearish: 0.5,
      notes: ["Options activity unavailable for this assessment"],
    };
  }

  const pcr = summary.putCallRatio;
  // Elevated put volume can signal hedging/fear; elevated call volume can signal bullish demand.
  let bullish = 0.5;
  let bearish = 0.5;
  const notes: string[] = [];

  if (pcr == null) {
    notes.push("Options chain loaded but put/call volume was sparse");
  } else if (pcr < 0.7) {
    bullish = 0.72;
    bearish = 0.28;
    notes.push(`Call volume leads puts (put/call ${pcr})`);
  } else if (pcr > 1.2) {
    bullish = 0.28;
    bearish = 0.72;
    notes.push(`Put volume leads calls (put/call ${pcr})`);
  } else {
    notes.push(`Put/call volume is balanced (${pcr})`);
  }

  if (summary.avgIv != null && summary.avgIv > 0.5) {
    // High IV → caution for long premium; nudge toward WAIT via conflict, not a hard veto.
    bullish = Math.min(bullish, 0.55);
    bearish = Math.min(bearish, 0.55);
    notes.push("Implied volatility looks elevated — premium buyers face richer prices");
  } else if (summary.avgIv != null) {
    notes.push("Implied volatility is not extreme in the sampled contracts");
  }

  return { module: "optionsActivity", bullish, bearish, notes };
}

export function scoreNewsSentiment(news: NewsArticle[]): ModuleScore {
  if (news.length === 0) {
    return {
      module: "newsSentiment",
      bullish: 0.5,
      bearish: 0.5,
      notes: ["No recent headlines available for sentiment"],
    };
  }

  let bull = 0;
  let bear = 0;
  for (const article of news) {
    const text = `${article.title} ${article.summary}`;
    if (BULLISH_WORDS.test(text)) bull += 1;
    if (BEARISH_WORDS.test(text)) bear += 1;
  }

  const total = bull + bear;
  if (total === 0) {
    return {
      module: "newsSentiment",
      bullish: 0.5,
      bearish: 0.5,
      notes: ["Headlines are mixed or neutral on tone"],
    };
  }

  const bullish = Math.min(0.85, 0.45 + bull / total / 2);
  const bearish = Math.min(0.85, 0.45 + bear / total / 2);
  return {
    module: "newsSentiment",
    bullish,
    bearish,
    notes: [
      bull >= bear
        ? `Recent headlines lean constructive (${bull} bullish vs ${bear} bearish cues)`
        : `Recent headlines lean cautious (${bear} bearish vs ${bull} bullish cues)`,
    ],
  };
}

export function scoreEarningsCatalysts(news: NewsArticle[]): ModuleScore {
  const hits = news.filter((n) =>
    EARNINGS_WORDS.test(`${n.title} ${n.summary}`),
  );

  if (hits.length === 0) {
    return {
      module: "earningsCatalysts",
      bullish: 0.5,
      bearish: 0.5,
      notes: ["No clear earnings catalyst in recent headlines"],
    };
  }

  // Earnings proximity / chatter increases uncertainty → push toward WAIT via balanced scores + risk note.
  return {
    module: "earningsCatalysts",
    bullish: 0.45,
    bearish: 0.45,
    notes: [
      "Earnings-related headlines detected — event risk can invalidate directional setups",
    ],
  };
}

export function earningsHintFromNews(news: NewsArticle[]): string | null {
  const hit = news.find((n) => EARNINGS_WORDS.test(`${n.title} ${n.summary}`));
  return hit ? hit.title : null;
}
