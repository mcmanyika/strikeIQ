"use client";

import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { usePreferencesStore } from "@/stores/preferences-store";
import type { NotificationCategory } from "@/types";

const categories: { id: NotificationCategory; label: string }[] = [
  { id: "new_setup", label: "New setups" },
  { id: "entry_condition", label: "Entry conditions" },
  { id: "setup_strengthened", label: "Setup strengthened" },
  { id: "setup_weakened", label: "Setup weakened" },
  { id: "setup_invalidated", label: "Setup invalidated" },
  { id: "target_reached", label: "Target reached" },
  { id: "important_news", label: "Important news" },
  { id: "upcoming_earnings", label: "Upcoming earnings" },
];

export default function SettingsPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const notificationCategories = usePreferencesStore(
    (s) => s.notificationCategories,
  );
  const setNotificationCategories = usePreferencesStore(
    (s) => s.setNotificationCategories,
  );

  function toggleCategory(id: NotificationCategory, enabled: boolean) {
    if (enabled) {
      setNotificationCategories([...notificationCategories, id]);
    } else {
      setNotificationCategories(
        notificationCategories.filter((c) => c !== id),
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Preferences are stored locally in demo mode.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Appearance</h2>
        <div className="mt-4 flex gap-2">
          <Button
            variant={resolvedTheme === "light" ? "default" : "outline"}
            onClick={() => setTheme("light")}
          >
            Light
          </Button>
          <Button
            variant={resolvedTheme === "dark" ? "default" : "outline"}
            onClick={() => setTheme("dark")}
          >
            Dark
          </Button>
          <Button variant="outline" onClick={() => setTheme("system")}>
            System
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Notifications</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Quiet hours and push delivery arrive with Firebase Cloud Messaging in
          Phase 4.
        </p>
        <div className="mt-4 space-y-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-3"
            >
              <Label htmlFor={cat.id}>{cat.label}</Label>
              <Switch
                id={cat.id}
                checked={notificationCategories.includes(cat.id)}
                onCheckedChange={(checked) =>
                  toggleCategory(cat.id, Boolean(checked))
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Privacy & account</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Account deletion and privacy controls will sync with Firebase Auth /
          Firestore when credentials are configured.
        </p>
      </section>
    </div>
  );
}
