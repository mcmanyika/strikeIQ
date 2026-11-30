"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Logo } from "@/components/shared/logo";
import { MarketStatusPill } from "@/components/shared/market-status-pill";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAlertsStore } from "@/stores/alerts-store";
import { useAuthStore } from "@/stores/auth-store";

export function DashboardHeader() {
  const user = useAuthStore((s) => s.user);
  const unread = useAlertsStore((s) => s.alerts.filter((a) => !a.read).length);
  const { resolvedTheme, setTheme } = useTheme();
  const [today, setToday] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => {
      setToday(
        new Intl.DateTimeFormat("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }).format(new Date()),
      );
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="flex h-11 items-center justify-between gap-3 px-3 md:px-5">
        <div className="flex items-center gap-3 md:hidden">
          <Logo href="/dashboard" />
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <p className="text-sm text-muted-foreground">{today || "Today"}</p>
          <MarketStatusPill />
        </div>

        <div className="flex items-center gap-1.5">
          <MarketStatusPill className="md:hidden" />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Sun className="size-4 dark:hidden" />
            <Moon className="hidden size-4 dark:block" />
          </Button>
          <Link
            href="/alerts"
            aria-label="Alerts"
            className="relative inline-flex size-8 items-center justify-center rounded-lg hover:bg-muted"
          >
            <Bell className="size-4" />
            {unread > 0 ? (
              <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-foreground" />
            ) : null}
          </Link>
          <Link href="/profile" className="ml-1">
            <Avatar size="sm">
              <AvatarFallback>
                {(user?.displayName ?? "D").slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>
    </header>
  );
}
