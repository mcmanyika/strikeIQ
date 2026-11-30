import {
  getAllDemoQuotes,
  getDemoBars,
  getDemoQuote,
  searchDemoStocks,
} from "@/lib/demo/stocks";
import type { MarketDataProvider } from "./types";

export const demoMarketDataProvider: MarketDataProvider = {
  async getQuote(symbol) {
    return getDemoQuote(symbol);
  },
  async getBars(symbol, range) {
    return getDemoBars(symbol, range);
  },
  async search(query) {
    return query.trim() ? searchDemoStocks(query) : getAllDemoQuotes();
  },
};
