import "server-only";

import { getDataMode } from "@/lib/providers/registry";
import { demoOptionsProvider } from "@/lib/options-data/demo-provider";
import { tradierOptionsProvider } from "@/lib/options-data/tradier-provider";
import {
  summarizeOptionsActivity,
  type OptionsActivitySummary,
} from "@/lib/signal-engine/context-modules";

/**
 * Best-effort options activity for assessments.
 * Never throws — missing keys / provider errors return null.
 */
export async function loadOptionsActivitySummary(
  symbol: string,
): Promise<OptionsActivitySummary | null> {
  try {
    if (getDataMode() === "demo") {
      const contracts = await demoOptionsProvider.getChain(symbol);
      return summarizeOptionsActivity(contracts);
    }
    if (!process.env.OPTIONS_DATA_API_KEY) return null;

    // Limit to nearest expirations via provider (already slices to 5).
    // For assessment quality we only need volume/IV shape, not every strike use-case.
    const contracts = await tradierOptionsProvider.getChain(symbol);
    return summarizeOptionsActivity(contracts);
  } catch {
    return null;
  }
}
