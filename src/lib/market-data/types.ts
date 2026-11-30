import type { PriceBar, StockQuote } from "@/types";

export interface MarketDataProvider {
  getQuote(symbol: string): Promise<StockQuote | null>;
  getBars(
    symbol: string,
    range: "1D" | "1W" | "1M" | "3M" | "1Y",
  ): Promise<PriceBar[]>;
  search(query: string): Promise<StockQuote[]>;
}
