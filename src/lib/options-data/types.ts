import type { OptionContract, OptionType } from "@/types";

export interface OptionsDataProvider {
  getChain(symbol: string, type?: OptionType): Promise<OptionContract[]>;
}
