"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SAMPLE_SYMBOLS } from "@/config/app";
import { searchDemoStocks } from "@/lib/demo/stocks";
import { cn } from "@/lib/utils";
import { usePreferencesStore } from "@/stores/preferences-store";
import { useWatchlistStore } from "@/stores/watchlist-store";
import type {
  NotificationCategory,
  TradingBudget,
  TradingExperience,
  TradingStyle,
} from "@/types";

const experienceOptions: { id: TradingExperience; label: string; hint: string }[] = [
  { id: "beginner", label: "Beginner", hint: "Still learning the basics" },
  { id: "intermediate", label: "Intermediate", hint: "Comfortable with calls and puts" },
  { id: "advanced", label: "Advanced", hint: "Use multi-leg strategies" },
];

const budgetOptions: { id: TradingBudget; label: string }[] = [
  { id: "under_100", label: "Under $100" },
  { id: "100_300", label: "$100–$300" },
  { id: "300_500", label: "$300–$500" },
  { id: "500_1000", label: "$500–$1,000" },
  { id: "over_1000", label: "Over $1,000" },
  { id: "custom", label: "Custom amount" },
];

const styleOptions: { id: TradingStyle; label: string }[] = [
  { id: "day", label: "Day trading" },
  { id: "swing", label: "Swing trading" },
  { id: "longer_term", label: "Longer-term options" },
  { id: "learning", label: "Still learning" },
];

const notifyChoices: { id: NotificationCategory; label: string }[] = [
  { id: "new_setup", label: "Potential CALL / PUT setups" },
  { id: "entry_condition", label: "Entry condition alerts" },
  { id: "target_reached", label: "Price target alerts" },
  { id: "setup_invalidated", label: "Setup invalidation alerts" },
  { id: "important_news", label: "Important financial news" },
  { id: "upcoming_earnings", label: "Upcoming earnings" },
];

function ChoiceCard({
  selected,
  title,
  hint,
  onClick,
}: {
  selected: boolean;
  title: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-2xl border px-4 py-3 text-left transition-colors",
        selected
          ? "border-foreground bg-accent"
          : "border-border bg-card hover:bg-accent/50",
      )}
    >
      <p className="font-medium">{title}</p>
      {hint ? <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p> : null}
    </button>
  );
}

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [customBudget, setCustomBudget] = useState("");
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([
    "AAL",
    "AAPL",
    "NVDA",
  ]);

  const setExperience = usePreferencesStore((s) => s.setExperience);
  const setBudget = usePreferencesStore((s) => s.setBudget);
  const setStyle = usePreferencesStore((s) => s.setStyle);
  const setNotificationCategories = usePreferencesStore(
    (s) => s.setNotificationCategories,
  );
  const completeOnboarding = usePreferencesStore((s) => s.completeOnboarding);
  const skipOnboarding = usePreferencesStore((s) => s.skipOnboarding);
  const experience = usePreferencesStore((s) => s.experience);
  const budget = usePreferencesStore((s) => s.budget);
  const style = usePreferencesStore((s) => s.style);
  const notificationCategories = usePreferencesStore(
    (s) => s.notificationCategories,
  );
  const add = useWatchlistStore((s) => s.add);
  const clear = useWatchlistStore((s) => s.clear);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) {
      return SAMPLE_SYMBOLS.map((symbol) => ({
        symbol,
        name: searchDemoStocks(symbol)[0]?.name ?? symbol,
      }));
    }
    return searchDemoStocks(q).map((s) => ({
      symbol: s.symbol,
      name: s.name,
    }));
  }, [query]);

  function toggleSymbol(symbol: string) {
    setSelectedSymbols((prev) =>
      prev.includes(symbol)
        ? prev.filter((s) => s !== symbol)
        : [...prev, symbol],
    );
  }

  function toggleNotify(id: NotificationCategory) {
    const next = notificationCategories.includes(id)
      ? notificationCategories.filter((c) => c !== id)
      : [...notificationCategories, id];
    setNotificationCategories(next);
  }

  function finish() {
    clear();
    selectedSymbols.forEach((s) => add(s));
    if (budget === "custom" && customBudget) {
      setBudget("custom", Number(customBudget));
    }
    completeOnboarding();
    toast.success("You're all set");
    router.push("/dashboard");
  }

  function skip() {
    skipOnboarding();
    toast.message("Onboarding skipped — you can update preferences anytime");
    router.push("/dashboard");
  }

  const steps = [
    {
      title: "How experienced are you with options trading?",
      body: (
        <div className="space-y-2">
          {experienceOptions.map((opt) => (
            <ChoiceCard
              key={opt.id}
              selected={experience === opt.id}
              title={opt.label}
              hint={opt.hint}
              onClick={() => setExperience(opt.id)}
            />
          ))}
        </div>
      ),
      canNext: Boolean(experience),
    },
    {
      title: "What is your typical trading budget?",
      body: (
        <div className="space-y-2">
          {budgetOptions.map((opt) => (
            <ChoiceCard
              key={opt.id}
              selected={budget === opt.id}
              title={opt.label}
              onClick={() => setBudget(opt.id)}
            />
          ))}
          {budget === "custom" ? (
            <Input
              type="number"
              min={1}
              placeholder="Enter amount in USD"
              value={customBudget}
              onChange={(e) => setCustomBudget(e.target.value)}
              className="mt-2"
            />
          ) : null}
        </div>
      ),
      canNext: Boolean(budget) && (budget !== "custom" || Number(customBudget) > 0),
    },
    {
      title: "What's your trading style?",
      body: (
        <div className="space-y-2">
          {styleOptions.map((opt) => (
            <ChoiceCard
              key={opt.id}
              selected={style === opt.id}
              title={opt.label}
              onClick={() => setStyle(opt.id)}
            />
          ))}
        </div>
      ),
      canNext: Boolean(style),
    },
    {
      title: "Select stocks to watch",
      body: (
        <div className="space-y-3">
          <Input
            placeholder="Search symbol or company"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="grid max-h-72 gap-2 overflow-y-auto">
            {results.map((stock) => {
              const selected = selectedSymbols.includes(stock.symbol);
              return (
                <button
                  key={stock.symbol}
                  type="button"
                  onClick={() => toggleSymbol(stock.symbol)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3 py-3 text-left",
                    selected
                      ? "border-foreground bg-accent"
                      : "border-border bg-card",
                  )}
                >
                  <span>
                    <span className="font-semibold">{stock.symbol}</span>
                    <span className="ml-2 text-sm text-muted-foreground">
                      {stock.name}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {selected ? "Selected" : "Add"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ),
      canNext: selectedSymbols.length > 0,
    },
    {
      title: "Choose your notifications",
      body: (
        <div className="space-y-3">
          {notifyChoices.map((opt) => {
            const checked = notificationCategories.includes(opt.id);
            return (
              <label
                key={opt.id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card px-3 py-3"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggleNotify(opt.id)}
                />
                <span className="text-sm font-medium">{opt.label}</span>
              </label>
            );
          })}
          <p className="text-xs text-muted-foreground">
            Alerts are designed to be concise — never urgent for urgency&apos;s sake.
          </p>
        </div>
      ),
      canNext: true,
    },
  ];

  const current = steps[step];

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Step {step + 1} of {steps.length}
        </p>
        <Button variant="ghost" size="sm" onClick={skip}>
          Skip for now
        </Button>
      </div>

      <div className="mb-4 flex gap-1.5">
        {steps.map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full",
              i <= step ? "bg-foreground" : "bg-muted",
            )}
          />
        ))}
      </div>

      <h1 className="text-2xl font-semibold tracking-tight">{current.title}</h1>
      <div className="mt-5">{current.body}</div>

      <div className="mt-8 flex gap-2">
        {step > 0 ? (
          <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
        ) : null}
        {step < steps.length - 1 ? (
          <Button
            className="flex-1"
            disabled={!current.canNext}
            onClick={() => setStep((s) => s + 1)}
          >
            Continue
          </Button>
        ) : (
          <Button className="flex-1" onClick={finish}>
            Go to dashboard
          </Button>
        )}
      </div>
    </div>
  );
}
