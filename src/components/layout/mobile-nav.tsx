"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Home, Search, User } from "lucide-react";
import { NAV_PRIMARY } from "@/config/app";
import { useAlertsStore } from "@/stores/alerts-store";
import { cn } from "@/lib/utils";

const iconMap = {
  home: Home,
  search: Search,
  bell: Bell,
  user: User,
} as const;

export function MobileNav() {
  const pathname = usePathname();
  const unread = useAlertsStore((s) => s.alerts.filter((a) => !a.read).length);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-4">
        {NAV_PRIMARY.map((item) => {
          const Icon = iconMap[item.icon];
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "relative flex min-h-12 flex-col items-center justify-center gap-0.5 text-[10px] font-medium",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span className="relative">
                  <Icon className="size-4" />
                  {item.href === "/alerts" && unread > 0 ? (
                    <span className="absolute -top-1 -right-2 flex size-3.5 items-center justify-center rounded bg-foreground text-[8px] text-background">
                      {unread}
                    </span>
                  ) : null}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
