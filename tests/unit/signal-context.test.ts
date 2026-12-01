import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  scoreNewsSentiment,
  scoreOptionsActivity,
  summarizeOptionsActivity,
} from "../../src/lib/signal-engine/context-modules";
import { computeIndicators } from "../../src/lib/signal-engine/indicators";
import type { OptionContract, PriceBar } from "../../src/types";

function bar(i: number, close: number): PriceBar {
  return {
    time: 1_700_000_000 + i * 86_400,
    open: close - 0.2,
    high: close + 0.5,
    low: close - 0.5,
    close,
    volume: 1_000_000 + i * 1000,
  };
}

describe("computeIndicators", () => {
  it("returns RSI/MACD for a trending series", () => {
    const bars = Array.from({ length: 60 }, (_, i) => bar(i, 100 + i * 0.4));
    const snap = computeIndicators(bars, { sessionVolume: 2_000_000 });
    assert.ok(snap.rsi != null);
    assert.ok((snap.rsi as number) > 50);
    assert.ok(snap.ema20 != null);
    assert.ok(snap.relativeVolume != null);
  });
});

describe("scoreNewsSentiment", () => {
  it("leans bullish on upgrade/beat headlines", () => {
    const score = scoreNewsSentiment([
      {
        id: "1",
        title: "Acme beats estimates as growth surges",
        source: "Test",
        url: "https://example.com",
        publishedAt: new Date().toISOString(),
        summary: "Analysts upgrade the stock after record results",
        isDemo: true,
      },
    ]);
    assert.ok(score.bullish > score.bearish);
  });
});

describe("scoreOptionsActivity", () => {
  it("flags call-heavy volume as bullish-leaning", () => {
    const contracts: OptionContract[] = [
      {
        id: "C1",
        symbol: "AAPL260117C00150000",
        underlying: "AAPL",
        type: "CALL",
        strike: 150,
        expiration: "2026-01-17",
        daysToExpiration: 30,
        bid: 2,
        ask: 2.1,
        mid: 2.05,
        last: 2.05,
        volume: 5000,
        openInterest: 1000,
        impliedVolatility: 0.3,
        delta: 0.4,
        theta: -0.05,
        gamma: 0.02,
        vega: 0.1,
        multiplier: 100,
        liquidity: "high",
        isDemo: true,
      },
      {
        id: "P1",
        symbol: "AAPL260117P00150000",
        underlying: "AAPL",
        type: "PUT",
        strike: 150,
        expiration: "2026-01-17",
        daysToExpiration: 30,
        bid: 1.5,
        ask: 1.6,
        mid: 1.55,
        last: 1.55,
        volume: 1000,
        openInterest: 800,
        impliedVolatility: 0.32,
        delta: -0.35,
        theta: -0.04,
        gamma: 0.02,
        vega: 0.1,
        multiplier: 100,
        liquidity: "medium",
        isDemo: true,
      },
    ];
    const summary = summarizeOptionsActivity(contracts);
    const score = scoreOptionsActivity(summary);
    assert.equal(summary.putCallRatio, 0.2);
    assert.ok(score.bullish > score.bearish);
  });
});
