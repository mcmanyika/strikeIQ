import type {
  Assessment,
  IndicatorSnapshot,
  MarketIndex,
  PriceBar,
  PriceLevels,
  RiskAssessment,
  SetupStatus,
  SparklinePoint,
  StockAssessment,
  StockQuote,
} from "@/types";
import { SIGNAL_MODEL_VERSION } from "@/config/app";

interface DemoStockMeta {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  assessment: Assessment;
  status: SetupStatus;
  strength: number | null;
  summary: string;
  reasons: string[];
  risks: string[];
  volume: number;
}

const NOW = Date.UTC(2026, 10, 30, 15, 30, 0);

export const DEMO_STOCKS: DemoStockMeta[] = [
  {
    symbol: "AAL",
    name: "American Airlines",
    price: 12.95,
    changePercent: 1.82,
    assessment: "CALL",
    status: "AWAITING_CONFIRMATION",
    strength: 68,
    summary: "Buying momentum is increasing.",
    reasons: [
      "Buying volume is increasing",
      "The stock is moving above its recent average price",
      "Overall market conditions are supportive",
    ],
    risks: [
      "Resistance near $13.40 has not been broken",
      "Airline stocks can move sharply on fuel and travel news",
    ],
    volume: 28_400_000,
  },
  {
    symbol: "TSLA",
    name: "Tesla",
    price: 248.62,
    changePercent: -2.14,
    assessment: "PUT",
    status: "DEVELOPING",
    strength: 61,
    summary: "Selling pressure is building near recent highs.",
    reasons: [
      "Price is slipping below a short-term rising average",
      "Relative volume is elevated on down moves",
      "Options activity leans toward protective puts",
    ],
    risks: [
      "High volatility can reverse setups quickly",
      "News catalysts can invalidate technical signals",
    ],
    volume: 92_100_000,
  },
  {
    symbol: "NVDA",
    name: "NVIDIA",
    price: 138.45,
    changePercent: 0.64,
    assessment: "WAIT",
    status: "INSUFFICIENT_DATA",
    strength: null,
    summary: "Signals conflict — better to wait for clarity.",
    reasons: [
      "Short-term momentum is mixed",
      "Support and resistance are close together",
      "No clear directional edge after recent consolidation",
    ],
    risks: [
      "Earnings proximity can widen swings",
      "Crowded AI theme increases headline risk",
    ],
    volume: 186_000_000,
  },
  {
    symbol: "AAPL",
    name: "Apple",
    price: 228.14,
    changePercent: 0.41,
    assessment: "CALL",
    status: "CONDITIONS_MET",
    strength: 74,
    summary: "Steady buying with constructive market backdrop.",
    reasons: [
      "Price holds above key support",
      "Volume confirms the upward drift",
      "Broader tech tape remains constructive",
    ],
    risks: [
      "Setup strength is not a probability of profit",
      "Premiums can still expire worthless",
    ],
    volume: 54_200_000,
  },
  {
    symbol: "AMD",
    name: "Advanced Micro Devices",
    price: 142.88,
    changePercent: -0.92,
    assessment: "WAIT",
    status: "DEVELOPING",
    strength: 42,
    summary: "Trend is unclear after a choppy session.",
    reasons: [
      "Price is oscillating around its short average",
      "Volume does not confirm a clear direction",
    ],
    risks: [
      "Semiconductor names can gap on sector news",
      "Liquidity is fine, but signal quality is weak",
    ],
    volume: 41_800_000,
  },
  {
    symbol: "MSFT",
    name: "Microsoft",
    price: 421.35,
    changePercent: 0.28,
    assessment: "CALL",
    status: "DEVELOPING",
    strength: 57,
    summary: "Gradual upside bias with calm volatility.",
    reasons: [
      "Price respects rising short-term averages",
      "Market direction remains mildly constructive",
    ],
    risks: ["Premiums may be expensive relative to expected move"],
    volume: 18_600_000,
  },
  {
    symbol: "AMZN",
    name: "Amazon",
    price: 198.72,
    changePercent: 1.05,
    assessment: "CALL",
    status: "AWAITING_CONFIRMATION",
    strength: 63,
    summary: "Buyers are stepping in above recent support.",
    reasons: [
      "Price reclaimed a monitored support zone",
      "Relative volume is supportive",
    ],
    risks: ["Needs a clean hold above support to confirm"],
    volume: 36_400_000,
  },
  {
    symbol: "META",
    name: "Meta Platforms",
    price: 572.4,
    changePercent: -0.55,
    assessment: "WAIT",
    status: "AWAITING_CONFIRMATION",
    strength: 48,
    summary: "No clear edge — monitoring for a break either way.",
    reasons: [
      "Indicators are mixed across timeframes",
      "News tone is neutral",
    ],
    risks: ["Wide option spreads can raise trading costs"],
    volume: 12_900_000,
  },
  {
    symbol: "SPY",
    name: "SPDR S&P 500 ETF",
    price: 592.18,
    changePercent: 0.36,
    assessment: "CALL",
    status: "CONDITIONS_MET",
    strength: 71,
    summary: "Broad market trend remains constructive.",
    reasons: [
      "Index holds above recent support",
      "VIX is relatively calm",
    ],
    risks: ["Macro headlines can reverse index moves quickly"],
    volume: 48_000_000,
  },
  {
    symbol: "QQQ",
    name: "Invesco QQQ Trust",
    price: 518.92,
    changePercent: 0.52,
    assessment: "CALL",
    status: "DEVELOPING",
    strength: 66,
    summary: "Tech-led strength with moderate momentum.",
    reasons: [
      "Nasdaq leadership remains intact",
      "Momentum and volume align modestly higher",
    ],
    risks: ["Concentration risk in mega-cap tech"],
    volume: 32_500_000,
  },
];

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function getDemoQuote(symbol: string): StockQuote | null {
  const stock = DEMO_STOCKS.find((s) => s.symbol === symbol.toUpperCase());
  if (!stock) return null;
  const previousClose = stock.price / (1 + stock.changePercent / 100);
  const change = stock.price - previousClose;
  return {
    symbol: stock.symbol,
    name: stock.name,
    price: stock.price,
    change: Number(change.toFixed(2)),
    changePercent: stock.changePercent,
    previousClose: Number(previousClose.toFixed(2)),
    open: Number((previousClose * (1 + (seededNoise(stock.price) - 0.5) * 0.004)).toFixed(2)),
    high: Number((stock.price * 1.008).toFixed(2)),
    low: Number((stock.price * 0.992).toFixed(2)),
    volume: stock.volume,
    updatedAt: new Date(NOW).toISOString(),
    isDemo: true,
  };
}

export function getDemoAssessment(symbol: string): StockAssessment | null {
  const stock = DEMO_STOCKS.find((s) => s.symbol === symbol.toUpperCase());
  if (!stock) return null;
  return {
    symbol: stock.symbol,
    assessment: stock.assessment,
    status: stock.status,
    strength: stock.strength,
    summary: stock.summary,
    reasons: stock.reasons,
    risks: stock.risks,
    dataTimestamp: new Date(NOW).toISOString(),
    isDemo: true,
    modelVersion: SIGNAL_MODEL_VERSION,
  };
}

export function getDemoSparkline(symbol: string, points = 24): SparklinePoint[] {
  const quote = getDemoQuote(symbol);
  if (!quote) return [];
  const result: SparklinePoint[] = [];
  let price = quote.previousClose;
  for (let i = 0; i < points; i++) {
    const drift = quote.changePercent / 100 / points;
    const noise = (seededNoise(quote.price + i * 7) - 0.5) * 0.004;
    price = price * (1 + drift + noise);
    result.push({ t: NOW - (points - i) * 15 * 60 * 1000, v: Number(price.toFixed(2)) });
  }
  result[result.length - 1].v = quote.price;
  return result;
}

export function getDemoBars(
  symbol: string,
  range: "1D" | "1W" | "1M" | "3M" | "1Y",
): PriceBar[] {
  const quote = getDemoQuote(symbol);
  if (!quote) return [];

  const configs: Record<typeof range, { count: number; stepMs: number }> = {
    "1D": { count: 78, stepMs: 5 * 60 * 1000 },
    "1W": { count: 35, stepMs: 60 * 60 * 1000 },
    "1M": { count: 30, stepMs: 24 * 60 * 60 * 1000 },
    "3M": { count: 66, stepMs: 24 * 60 * 60 * 1000 },
    "1Y": { count: 52, stepMs: 7 * 24 * 60 * 60 * 1000 },
  };

  const { count, stepMs } = configs[range];
  const bars: PriceBar[] = [];
  let close = quote.price * (1 - quote.changePercent / 100);

  for (let i = 0; i < count; i++) {
    const open = close;
    const move = (seededNoise(quote.price * 10 + i) - 0.48) * quote.price * 0.012;
    close = Math.max(0.5, open + move);
    const high = Math.max(open, close) * (1 + seededNoise(i + 3) * 0.004);
    const low = Math.min(open, close) * (1 - seededNoise(i + 5) * 0.004);
    bars.push({
      time: Math.floor((NOW - (count - i) * stepMs) / 1000),
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.floor(quote.volume / count * (0.6 + seededNoise(i + 9))),
    });
  }
  bars[bars.length - 1].close = quote.price;
  return bars;
}

export function getDemoPriceLevels(symbol: string): PriceLevels | null {
  const quote = getDemoQuote(symbol);
  const assessment = getDemoAssessment(symbol);
  if (!quote || !assessment) return null;

  const p = quote.price;
  if (assessment.assessment === "CALL") {
    return {
      current: p,
      entryCondition: Number((p * 1.005).toFixed(2)),
      support: Number((p * 0.97).toFixed(2)),
      resistance: Number((p * 1.03).toFixed(2)),
      target: Number((p * 1.06).toFixed(2)),
      invalidation: Number((p * 0.955).toFixed(2)),
      horizon: "A few days to a few weeks",
    };
  }
  if (assessment.assessment === "PUT") {
    return {
      current: p,
      entryCondition: Number((p * 0.995).toFixed(2)),
      support: Number((p * 0.97).toFixed(2)),
      resistance: Number((p * 1.025).toFixed(2)),
      target: Number((p * 0.94).toFixed(2)),
      invalidation: Number((p * 1.04).toFixed(2)),
      horizon: "A few days to a few weeks",
    };
  }
  return {
    current: p,
    entryCondition: null,
    support: Number((p * 0.98).toFixed(2)),
    resistance: Number((p * 1.02).toFixed(2)),
    target: null,
    invalidation: null,
    horizon: "Waiting for clearer conditions",
  };
}

export function getDemoRisk(symbol: string): RiskAssessment | null {
  const assessment = getDemoAssessment(symbol);
  if (!assessment) return null;
  return {
    relativeRisk:
      assessment.assessment === "WAIT"
        ? "moderate"
        : assessment.strength && assessment.strength > 70
          ? "moderate"
          : "higher",
    volatility: ["TSLA", "NVDA", "AMD"].includes(symbol) ? "high" : "medium",
    upcomingEarnings: symbol === "NVDA" ? "In about 3 weeks" : null,
    marketUncertainty: "medium",
    liquidityConcerns: false,
    conflictingIndicators: assessment.assessment === "WAIT",
  };
}

export function getDemoIndicators(symbol: string): IndicatorSnapshot | null {
  const quote = getDemoQuote(symbol);
  if (!quote) return null;
  const seed = quote.price;
  return {
    rsi: Number((45 + seededNoise(seed) * 25).toFixed(1)),
    macd: {
      value: Number(((seededNoise(seed + 1) - 0.5) * 2).toFixed(2)),
      signal: Number(((seededNoise(seed + 2) - 0.5) * 1.5).toFixed(2)),
      histogram: Number(((seededNoise(seed + 3) - 0.5) * 0.8).toFixed(2)),
    },
    vwap: Number((quote.price * (0.995 + seededNoise(seed + 4) * 0.01)).toFixed(2)),
    ema20: Number((quote.price * (0.99 + seededNoise(seed + 5) * 0.02)).toFixed(2)),
    sma50: Number((quote.price * (0.97 + seededNoise(seed + 6) * 0.04)).toFixed(2)),
    atr: Number((quote.price * 0.02).toFixed(2)),
    relativeVolume: Number((0.8 + seededNoise(seed + 7) * 0.8).toFixed(2)),
    bollinger: {
      upper: Number((quote.price * 1.04).toFixed(2)),
      middle: Number(quote.price.toFixed(2)),
      lower: Number((quote.price * 0.96).toFixed(2)),
    },
    putCallRatio: Number((0.7 + seededNoise(seed + 8) * 0.6).toFixed(2)),
    impliedVolatility: Number((0.25 + seededNoise(seed + 9) * 0.35).toFixed(2)),
  };
}

export function getDemoMarketOverview(): MarketIndex[] {
  return [
    { symbol: "SPX", name: "S&P 500", price: 5921.4, changePercent: 0.34, sentiment: "bullish" },
    { symbol: "IXIC", name: "NASDAQ", price: 19102.8, changePercent: 0.51, sentiment: "bullish" },
    { symbol: "DJI", name: "Dow Jones", price: 43885.2, changePercent: 0.18, sentiment: "neutral" },
    { symbol: "VIX", name: "VIX", price: 14.62, changePercent: -2.4, sentiment: "bullish" },
  ];
}

export function searchDemoStocks(query: string): StockQuote[] {
  const q = query.trim().toLowerCase();
  if (!q) return DEMO_STOCKS.map((s) => getDemoQuote(s.symbol)!);
  return DEMO_STOCKS.filter(
    (s) =>
      s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
  )
    .map((s) => getDemoQuote(s.symbol)!)
    .filter(Boolean);
}

export function getAllDemoQuotes(): StockQuote[] {
  return DEMO_STOCKS.map((s) => getDemoQuote(s.symbol)!);
}
