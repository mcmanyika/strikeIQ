"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AlertItem, NotificationCategory } from "@/types";
import { DEMO_ALERTS } from "@/lib/demo/alerts";

interface AlertsState {
  alerts: AlertItem[];
  markRead: (id: string) => void;
  markAllRead: () => void;
  addAlert: (
    partial: Omit<AlertItem, "id" | "createdAt" | "read" | "isDemo">,
  ) => void;
  unreadCount: () => number;
}

export const useAlertsStore = create<AlertsState>()(
  persist(
    (set, get) => ({
      alerts: DEMO_ALERTS,
      markRead: (id) =>
        set({
          alerts: get().alerts.map((a) =>
            a.id === id ? { ...a, read: true } : a,
          ),
        }),
      markAllRead: () =>
        set({
          alerts: get().alerts.map((a) => ({ ...a, read: true })),
        }),
      addAlert: (partial) => {
        const category = partial.category as NotificationCategory;
        const alert: AlertItem = {
          ...partial,
          category,
          id: `alert-${Date.now()}`,
          createdAt: new Date().toISOString(),
          read: false,
          isDemo: true,
        };
        set({ alerts: [alert, ...get().alerts] });
      },
      unreadCount: () => get().alerts.filter((a) => !a.read).length,
    }),
    { name: "strikeiq-alerts" },
  ),
);
