"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  NotificationCategory,
  TradingBudget,
  TradingExperience,
  TradingStyle,
  UserPreferences,
} from "@/types";

interface PreferencesState extends UserPreferences {
  setExperience: (experience: TradingExperience) => void;
  setBudget: (budget: TradingBudget, customBudget?: number | null) => void;
  setStyle: (style: TradingStyle) => void;
  setNotificationCategories: (categories: NotificationCategory[]) => void;
  completeOnboarding: () => void;
  skipOnboarding: () => void;
  resetOnboarding: () => void;
}

const defaultCategories: NotificationCategory[] = [
  "new_setup",
  "entry_condition",
  "setup_invalidated",
  "important_news",
  "upcoming_earnings",
];

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      experience: null,
      budget: null,
      customBudget: null,
      style: null,
      notificationCategories: defaultCategories,
      onboardingComplete: false,
      setExperience: (experience) => set({ experience }),
      setBudget: (budget, customBudget = null) => set({ budget, customBudget }),
      setStyle: (style) => set({ style }),
      setNotificationCategories: (notificationCategories) =>
        set({ notificationCategories }),
      completeOnboarding: () => set({ onboardingComplete: true }),
      skipOnboarding: () => set({ onboardingComplete: true }),
      resetOnboarding: () =>
        set({
          experience: null,
          budget: null,
          customBudget: null,
          style: null,
          notificationCategories: defaultCategories,
          onboardingComplete: false,
        }),
    }),
    { name: "strikeiq-preferences" },
  ),
);
