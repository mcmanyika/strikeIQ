"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OptionType, PaperPosition } from "@/types";
import { DEFAULT_PAPER_BALANCE } from "@/config/app";

interface PaperTradingState {
  balance: number;
  positions: PaperPosition[];
  openPosition: (input: {
    symbol: string;
    type: OptionType;
    strike: number;
    premium: number;
    contracts: number;
    expiration: string;
  }) => { ok: true; id: string } | { ok: false; error: string };
  closePosition: (id: string, exitPremium: number) => void;
  reset: () => void;
}

export const usePaperTradingStore = create<PaperTradingState>()(
  persist(
    (set, get) => ({
      balance: DEFAULT_PAPER_BALANCE,
      positions: [],
      openPosition: (input) => {
        const multiplier = 100;
        const cost = input.premium * multiplier * input.contracts;
        // Simulate modest slippage on ask
        const slipped = cost * 1.01;
        if (slipped > get().balance) {
          return { ok: false, error: "Insufficient virtual balance." };
        }
        const id = `paper-${Date.now()}`;
        const position: PaperPosition = {
          id,
          symbol: input.symbol.toUpperCase(),
          type: input.type,
          strike: input.strike,
          premium: input.premium,
          contracts: input.contracts,
          multiplier,
          expiration: input.expiration,
          openedAt: new Date().toISOString(),
          closedAt: null,
          entryPrice: Number((input.premium * 1.01).toFixed(2)),
          exitPrice: null,
          status: "open",
          isSimulated: true,
          label: "SIMULATED",
        };
        set({
          balance: Number((get().balance - slipped).toFixed(2)),
          positions: [position, ...get().positions],
        });
        return { ok: true, id };
      },
      closePosition: (id, exitPremium) => {
        const pos = get().positions.find((p) => p.id === id);
        if (!pos || pos.status !== "open") return;
        const proceeds = exitPremium * 0.99 * pos.multiplier * pos.contracts;
        set({
          balance: Number((get().balance + proceeds).toFixed(2)),
          positions: get().positions.map((p) =>
            p.id === id
              ? {
                  ...p,
                  status: "closed" as const,
                  closedAt: new Date().toISOString(),
                  exitPrice: Number((exitPremium * 0.99).toFixed(2)),
                }
              : p,
          ),
        });
      },
      reset: () => set({ balance: DEFAULT_PAPER_BALANCE, positions: [] }),
    }),
    { name: "strikeiq-paper-trading" },
  ),
);
