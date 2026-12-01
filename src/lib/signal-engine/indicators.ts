import type { IndicatorSnapshot, PriceBar } from "@/types";

function sma(values: number[], period: number): number | null {
  if (values.length < period) return null;
  const slice = values.slice(-period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

function ema(values: number[], period: number): number | null {
  if (values.length < period) return null;
  const k = 2 / (period + 1);
  let prev = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < values.length; i++) {
    prev = values[i]! * k + prev * (1 - k);
  }
  return prev;
}

function rsi(closes: number[], period = 14): number | null {
  if (closes.length < period + 1) return null;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i]! - closes[i - 1]!;
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return Number((100 - 100 / (1 + rs)).toFixed(2));
}

function atr(bars: PriceBar[], period = 14): number | null {
  if (bars.length < period + 1) return null;
  const trs: number[] = [];
  for (let i = 1; i < bars.length; i++) {
    const cur = bars[i]!;
    const prev = bars[i - 1]!;
    trs.push(
      Math.max(
        cur.high - cur.low,
        Math.abs(cur.high - prev.close),
        Math.abs(cur.low - prev.close),
      ),
    );
  }
  return sma(trs, period);
}

function macd(closes: number[]): IndicatorSnapshot["macd"] {
  if (closes.length < 35) return null;
  const buildEmaSeries = (period: number) => {
    const k = 2 / (period + 1);
    const out: number[] = [];
    let prev = closes.slice(0, period).reduce((a, b) => a + b, 0) / period;
    for (let i = 0; i < closes.length; i++) {
      if (i < period - 1) {
        out.push(NaN);
        continue;
      }
      if (i === period - 1) {
        out.push(prev);
        continue;
      }
      prev = closes[i]! * k + prev * (1 - k);
      out.push(prev);
    }
    return out;
  };
  const e12 = buildEmaSeries(12);
  const e26 = buildEmaSeries(26);
  const macdLine: number[] = closes.map((_, i) =>
    Number.isFinite(e12[i]) && Number.isFinite(e26[i]) ? e12[i]! - e26[i]! : NaN,
  );
  const validMacd = macdLine.filter((v) => Number.isFinite(v));
  if (validMacd.length < 9) return null;

  const signalK = 2 / (9 + 1);
  let signalPrev =
    validMacd.slice(0, 9).reduce((a, b) => a + b, 0) / 9;
  const signals: number[] = [];
  let seen = 0;
  for (const v of macdLine) {
    if (!Number.isFinite(v)) {
      signals.push(NaN);
      continue;
    }
    seen += 1;
    if (seen < 9) {
      signals.push(NaN);
      continue;
    }
    if (seen === 9) {
      signals.push(signalPrev);
      continue;
    }
    signalPrev = v * signalK + signalPrev * (1 - signalK);
    signals.push(signalPrev);
  }

  const lastMacd = macdLine[macdLine.length - 1]!;
  const lastSignal = signals[signals.length - 1]!;
  if (!Number.isFinite(lastMacd) || !Number.isFinite(lastSignal)) return null;

  return {
    value: Number(lastMacd.toFixed(4)),
    signal: Number(lastSignal.toFixed(4)),
    histogram: Number((lastMacd - lastSignal).toFixed(4)),
  };
}

function bollinger(closes: number[], period = 20) {
  const mid = sma(closes, period);
  if (mid == null || closes.length < period) return null;
  const slice = closes.slice(-period);
  const variance =
    slice.reduce((sum, v) => sum + (v - mid) ** 2, 0) / period;
  const std = Math.sqrt(variance);
  return {
    upper: Number((mid + 2 * std).toFixed(2)),
    middle: Number(mid.toFixed(2)),
    lower: Number((mid - 2 * std).toFixed(2)),
  };
}

export function computeIndicators(
  bars: PriceBar[],
  extras?: {
    putCallRatio?: number | null;
    impliedVolatility?: number | null;
    sessionVolume?: number;
  },
): IndicatorSnapshot {
  const closes = bars.map((b) => b.close);
  const volumes = bars.map((b) => b.volume);
  const avgVol = sma(volumes, Math.min(20, volumes.length));
  const sessionVolume = extras?.sessionVolume ?? volumes[volumes.length - 1] ?? 0;

  const ema20 = ema(closes, 20);
  const sma50 = sma(closes, 50);
  const atrVal = atr(bars);

  return {
    rsi: rsi(closes),
    macd: macd(closes),
    vwap: null,
    ema20: ema20 != null ? Number(ema20.toFixed(2)) : null,
    sma50: sma50 != null ? Number(sma50.toFixed(2)) : null,
    atr: atrVal != null ? Number(atrVal.toFixed(2)) : null,
    relativeVolume:
      avgVol && avgVol > 0
        ? Number((sessionVolume / avgVol).toFixed(2))
        : null,
    bollinger: bollinger(closes),
    putCallRatio: extras?.putCallRatio ?? null,
    impliedVolatility: extras?.impliedVolatility ?? null,
  };
}
