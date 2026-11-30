import { getDemoOptionChain } from "@/lib/demo/options";
import type { OptionsDataProvider } from "./types";

export const demoOptionsProvider: OptionsDataProvider = {
  async getChain(symbol, type) {
    return getDemoOptionChain(symbol, type);
  },
};
