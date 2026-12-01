import type { SubscriptionTierConfig } from "@/types";

export const APP_NAME = "StrikeIQ";
export const APP_TAGLINE =
  "You choose the stocks. We watch the market. You make the decision.";

export const FEATURE_FLAGS = {
  personalizedRecommendations: false,
  liveMarketData: Boolean(process.env.MARKET_DATA_API_KEY),
  liveOptionsData: Boolean(process.env.OPTIONS_DATA_API_KEY),
  liveAiExplanations: Boolean(process.env.OPENAI_API_KEY),
  liveNews: Boolean(process.env.NEWS_API_KEY),
  stripeCheckout: false,
  pushNotifications: false,
} as const;

export const SIGNAL_WEIGHTS = {
  technical: 0.25,
  momentumVolume: 0.2,
  optionsActivity: 0.2,
  newsSentiment: 0.15,
  marketDirection: 0.1,
  earningsCatalysts: 0.1,
} as const;

export const SIGNAL_MODEL_VERSION = "research-v0.2.0";

export const DEFAULT_PAPER_BALANCE = 10_000;

export const SAMPLE_SYMBOLS = [
  "AAL",
  "TSLA",
  "NVDA",
  "AAPL",
  "AMD",
  "MSFT",
  "AMZN",
  "META",
  "SPY",
  "QQQ",
] as const;

export const SAMPLE_SYMBOL_NAMES: Record<(typeof SAMPLE_SYMBOLS)[number], string> = {
  AAL: "American Airlines",
  TSLA: "Tesla",
  NVDA: "NVIDIA",
  AAPL: "Apple",
  AMD: "Advanced Micro Devices",
  MSFT: "Microsoft",
  AMZN: "Amazon",
  META: "Meta Platforms",
  SPY: "SPDR S&P 500 ETF",
  QQQ: "Invesco QQQ Trust",
};

export const SUBSCRIPTION_TIERS: SubscriptionTierConfig[] = [
  {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    watchlistLimit: 3,
    features: [
      "Track up to 3 stocks",
      "Basic stock analysis",
      "Delayed market data where permitted",
      "Learning center",
      "Basic calculator",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceMonthly: 29,
    watchlistLimit: 25,
    highlighted: true,
    features: [
      "Track up to 25 stocks",
      "Real-time data where licensed",
      "AI explanations",
      "Smart alerts",
      "Options finder",
      "Paper trading",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    priceMonthly: 79,
    watchlistLimit: 100,
    features: [
      "Expanded watchlist",
      "Advanced analytics",
      "Options activity analysis",
      "Advanced notifications",
      "Signal history",
      "Backtesting features",
    ],
  },
];

export const NAV_PRIMARY = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/discover", label: "Discover", icon: "search" },
  { href: "/alerts", label: "Alerts", icon: "bell" },
  { href: "/profile", label: "Profile", icon: "user" },
] as const;

export const NAV_SECONDARY = [
  { href: "/watchlist", label: "Watchlist" },
  { href: "/paper-trading", label: "Paper Trading" },
  { href: "/history", label: "History" },
  { href: "/learn", label: "Learn" },
  { href: "/settings", label: "Settings" },
  { href: "/subscription", label: "Subscription" },
] as const;
