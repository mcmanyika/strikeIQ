export type Assessment = "CALL" | "PUT" | "WAIT";

export type SetupStatus =
  | "DEVELOPING"
  | "AWAITING_CONFIRMATION"
  | "CONDITIONS_MET"
  | "INVALIDATED"
  | "INSUFFICIENT_DATA";

export type TradingExperience = "beginner" | "intermediate" | "advanced";

export type TradingBudget =
  | "under_100"
  | "100_300"
  | "300_500"
  | "500_1000"
  | "over_1000"
  | "custom";

export type TradingStyle =
  | "day"
  | "swing"
  | "longer_term"
  | "learning";

export type HoldingPeriod = "today" | "few_days" | "few_weeks" | "one_to_three_months";

export type RiskPreference = "lower" | "balanced" | "aggressive";

export type MarketStatus = "open" | "closed" | "pre" | "after" | "holiday";

export type OptionType = "CALL" | "PUT";

export type UserRole = "user" | "admin";

export type SubscriptionPlan = "free" | "pro" | "elite";

export type NotificationCategory =
  | "new_setup"
  | "entry_condition"
  | "setup_strengthened"
  | "setup_weakened"
  | "setup_invalidated"
  | "target_reached"
  | "important_news"
  | "upcoming_earnings";

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  marketCap?: number;
  updatedAt: string;
  isDemo: boolean;
}

export interface SparklinePoint {
  t: number;
  v: number;
}

export interface PriceBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockAssessment {
  symbol: string;
  assessment: Assessment;
  status: SetupStatus;
  strength: number | null;
  summary: string;
  reasons: string[];
  risks: string[];
  dataTimestamp: string | null;
  isDemo: boolean;
  modelVersion: string;
}

export interface PriceLevels {
  current: number;
  entryCondition: number | null;
  support: number | null;
  resistance: number | null;
  target: number | null;
  invalidation: number | null;
  horizon: string;
}

export interface RiskAssessment {
  relativeRisk: "lower" | "moderate" | "higher";
  volatility: "low" | "medium" | "high";
  upcomingEarnings: string | null;
  marketUncertainty: "low" | "medium" | "high";
  liquidityConcerns: boolean;
  conflictingIndicators: boolean;
}

export interface IndicatorSnapshot {
  rsi: number | null;
  macd: { value: number; signal: number; histogram: number } | null;
  vwap: number | null;
  ema20: number | null;
  sma50: number | null;
  atr: number | null;
  relativeVolume: number | null;
  bollinger: { upper: number; middle: number; lower: number } | null;
  putCallRatio: number | null;
  impliedVolatility: number | null;
}

export interface WatchlistItem {
  symbol: string;
  addedAt: string;
}

export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  sentiment: "bullish" | "bearish" | "neutral";
}

export interface OptionContract {
  id: string;
  symbol: string;
  underlying: string;
  type: OptionType;
  strike: number;
  expiration: string;
  daysToExpiration: number;
  bid: number;
  ask: number;
  mid: number;
  last: number;
  volume: number;
  openInterest: number;
  impliedVolatility: number;
  delta: number;
  theta: number;
  gamma: number;
  vega: number;
  multiplier: number;
  liquidity: "high" | "medium" | "low";
  isDemo: boolean;
}

export interface RankedContract extends OptionContract {
  estimatedCost: number;
  maxAffordableQty: number;
  breakEven: number;
  maxLoss: number;
  riskExplanation: string;
}

export interface AlertItem {
  id: string;
  category: NotificationCategory;
  symbol: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  isDemo: boolean;
}

export interface PaperPosition {
  id: string;
  symbol: string;
  type: OptionType;
  strike: number;
  premium: number;
  contracts: number;
  multiplier: number;
  expiration: string;
  openedAt: string;
  closedAt: string | null;
  entryPrice: number;
  exitPrice: number | null;
  status: "open" | "closed";
  isSimulated: true;
  label: "SIMULATED";
}

export interface SignalHistoryEntry {
  id: string;
  symbol: string;
  assessment: Assessment;
  status: SetupStatus;
  timestamp: string;
  priceAtSignal: number;
  horizon: string;
  subsequentMovePercent: number | null;
  invalidated: boolean;
  modelVersion: string;
  isDemo: boolean;
}

export interface UserPreferences {
  experience: TradingExperience | null;
  budget: TradingBudget | null;
  customBudget: number | null;
  style: TradingStyle | null;
  notificationCategories: NotificationCategory[];
  onboardingComplete: boolean;
}

export interface DemoUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  plan: SubscriptionPlan;
  avatarUrl?: string;
}

export interface ChartRange {
  key: "1D" | "1W" | "1M" | "3M" | "1Y";
  label: string;
}

export interface LearnTopic {
  id: string;
  title: string;
  summary: string;
  content: string[];
  level: "beginner" | "intermediate";
}

export interface SubscriptionTierConfig {
  id: SubscriptionPlan;
  name: string;
  priceMonthly: number;
  features: string[];
  watchlistLimit: number;
  highlighted?: boolean;
}
