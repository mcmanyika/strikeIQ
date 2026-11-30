"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WatchlistItem } from "@/types";
import { useAuthStore } from "@/stores/auth-store";

async function syncWatchlistAdd(symbol: string) {
  const user = useAuthStore.getState().user;
  if (!user || useAuthStore.getState().authProvider !== "firebase") return;
  const { upsertWatchlistSymbol } = await import("@/lib/firebase/watchlist");
  await upsertWatchlistSymbol(user.id, symbol);
}

async function syncWatchlistRemove(symbol: string) {
  const user = useAuthStore.getState().user;
  if (!user || useAuthStore.getState().authProvider !== "firebase") return;
  const { removeWatchlistSymbol } = await import("@/lib/firebase/watchlist");
  await removeWatchlistSymbol(user.id, symbol);
}

interface WatchlistState {
  items: WatchlistItem[];
  recentlyViewed: string[];
  setItems: (items: WatchlistItem[]) => void;
  add: (symbol: string) => void;
  remove: (symbol: string) => void;
  toggle: (symbol: string) => void;
  has: (symbol: string) => boolean;
  trackView: (symbol: string) => void;
  clear: () => void;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [
        { symbol: "AAL", addedAt: "2026-11-30T12:00:00.000Z" },
        { symbol: "AAPL", addedAt: "2026-11-30T12:00:00.000Z" },
        { symbol: "TSLA", addedAt: "2026-11-30T12:00:00.000Z" },
        { symbol: "NVDA", addedAt: "2026-11-30T12:00:00.000Z" },
        { symbol: "SPY", addedAt: "2026-11-30T12:00:00.000Z" },
      ],
      recentlyViewed: ["AAPL", "NVDA", "TSLA"],
      setItems: (items) => set({ items }),
      add: (symbol) => {
        const upper = symbol.toUpperCase();
        if (get().items.some((i) => i.symbol === upper)) return;
        set({
          items: [
            ...get().items,
            { symbol: upper, addedAt: new Date().toISOString() },
          ],
        });
        void syncWatchlistAdd(upper);
      },
      remove: (symbol) => {
        const upper = symbol.toUpperCase();
        set({
          items: get().items.filter((i) => i.symbol !== upper),
        });
        void syncWatchlistRemove(upper);
      },
      toggle: (symbol) => {
        const upper = symbol.toUpperCase();
        if (get().items.some((i) => i.symbol === upper)) {
          get().remove(upper);
        } else {
          get().add(upper);
        }
      },
      has: (symbol) =>
        get().items.some((i) => i.symbol === symbol.toUpperCase()),
      trackView: (symbol) => {
        const upper = symbol.toUpperCase();
        const next = [
          upper,
          ...get().recentlyViewed.filter((s) => s !== upper),
        ].slice(0, 8);
        set({ recentlyViewed: next });
      },
      clear: () => set({ items: [] }),
    }),
    { name: "strikeiq-watchlist" },
  ),
);
