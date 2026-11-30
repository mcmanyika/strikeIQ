import "server-only";

import type { OptionContract, OptionType } from "@/types";
import type { OptionsDataProvider } from "./types";

const BASE = process.env.TRADIER_API_BASE ?? "https://api.tradier.com/v1";

function token(): string {
  const key = process.env.OPTIONS_DATA_API_KEY;
  if (!key) throw new Error("OPTIONS_DATA_API_KEY is missing.");
  return key;
}

async function tradierGet<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token()}`,
      Accept: "application/json",
    },
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Tradier request failed (${res.status}): ${body.slice(0, 240)}`);
  }

  return res.json() as Promise<T>;
}

function daysUntil(expiration: string): number {
  const exp = new Date(`${expiration}T21:00:00Z`).getTime();
  return Math.max(0, Math.ceil((exp - Date.now()) / (24 * 60 * 60 * 1000)));
}

function liquidity(volume: number, openInterest: number, spread: number, mid: number) {
  const spreadPct = mid > 0 ? spread / mid : 1;
  if (volume >= 100 && openInterest >= 500 && spreadPct <= 0.05) return "high" as const;
  if (volume >= 20 || openInterest >= 100) return "medium" as const;
  return "low" as const;
}

export const tradierOptionsProvider: OptionsDataProvider = {
  async getChain(symbol, type) {
    const underlying = symbol.toUpperCase();

    type ExpRes = { expirations?: { date?: string[] | string } };
    const expData = await tradierGet<ExpRes>("/markets/options/expirations", {
      symbol: underlying,
      includeAllRoots: "true",
    });

    const raw = expData.expirations?.date;
    const expirations = (Array.isArray(raw) ? raw : raw ? [raw] : []).slice(0, 5);
    if (expirations.length === 0) return [];

    const contracts: OptionContract[] = [];

    for (const expiration of expirations) {
      type ChainRes = {
        options?: {
          option?: Array<{
            symbol: string;
            option_type: "call" | "put";
            strike: number;
            expiration_date: string;
            bid: number;
            ask: number;
            last: number;
            volume: number;
            open_interest: number;
            greeks?: {
              delta?: number;
              gamma?: number;
              theta?: number;
              vega?: number;
              mid_iv?: number;
            };
          }> | {
            symbol: string;
            option_type: "call" | "put";
            strike: number;
            expiration_date: string;
            bid: number;
            ask: number;
            last: number;
            volume: number;
            open_interest: number;
            greeks?: {
              delta?: number;
              gamma?: number;
              theta?: number;
              vega?: number;
              mid_iv?: number;
            };
          };
        };
      };

      const chain = await tradierGet<ChainRes>("/markets/options/chains", {
        symbol: underlying,
        expiration,
        greeks: "true",
      });

      const rawOpts = chain.options?.option;
      const list = !rawOpts
        ? []
        : Array.isArray(rawOpts)
          ? rawOpts
          : [rawOpts];

      for (const opt of list) {
        const optType: OptionType = opt.option_type === "put" ? "PUT" : "CALL";
        if (type && optType !== type) continue;

        const bid = opt.bid ?? 0;
        const ask = opt.ask ?? 0;
        const mid = Number((((bid + ask) / 2) || opt.last || 0).toFixed(2));
        const spread = Math.max(0, ask - bid);

        contracts.push({
          id: opt.symbol,
          symbol: opt.symbol,
          underlying,
          type: optType,
          strike: opt.strike,
          expiration: opt.expiration_date,
          daysToExpiration: daysUntil(opt.expiration_date),
          bid,
          ask,
          mid,
          last: opt.last ?? mid,
          volume: opt.volume ?? 0,
          openInterest: opt.open_interest ?? 0,
          impliedVolatility: opt.greeks?.mid_iv ?? 0,
          delta: opt.greeks?.delta ?? 0,
          theta: opt.greeks?.theta ?? 0,
          gamma: opt.greeks?.gamma ?? 0,
          vega: opt.greeks?.vega ?? 0,
          multiplier: 100,
          liquidity: liquidity(opt.volume ?? 0, opt.open_interest ?? 0, spread, mid),
          isDemo: false,
        });
      }
    }

    return contracts;
  },
};
