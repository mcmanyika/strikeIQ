"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  History,
  Home,
  LineChart,
  Search,
  Settings,
  User,
  Wallet,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { NAV_PRIMARY, NAV_SECONDARY } from "@/config/app";
import { useAlertsStore } from "@/stores/alerts-store";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const iconMap = {
  home: Home,
  search: Search,
  bell: Bell,
  user: User,
} as const;

const secondaryIcons: Record<string, typeof Home> = {
  "/watchlist": LineChart,
  "/paper-trading": Wallet,
  "/history": History,
  "/learn": BookOpen,
  "/settings": Settings,
  "/subscription": ClipboardList,
};

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const unread = useAlertsStore((s) => s.alerts.filter((a) => !a.read).length);

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] md:flex",
        collapsed ? "w-[72px]" : "w-60",
      )}
    >
      <div className="flex h-14 items-center justify-between px-3">
        <Logo
          href="/dashboard"
          showWordmark={!collapsed}
          className={cn(collapsed && "justify-center w-full")}
        />
        {!collapsed ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleSidebar}
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="size-4" />
          </Button>
        ) : null}
      </div>

      {collapsed ? (
        <div className="px-2 pb-2">
          <Button
            variant="ghost"
            size="icon"
            className="w-full"
            onClick={toggleSidebar}
            aria-label="Expand sidebar"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      ) : null}

      <nav className="flex flex-1 flex-col gap-1 px-2 py-2">
        {NAV_PRIMARY.map((item) => {
          const Icon = iconMap[item.icon];
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                collapsed && "justify-center px-0",
              )}
              title={item.label}
            >
              <Icon className="size-5 shrink-0" />
              {!collapsed ? <span>{item.label}</span> : null}
              {item.href === "/alerts" && unread > 0 ? (
                <span
                  className={cn(
                    "rounded-full bg-bearish px-1.5 text-[10px] font-semibold text-white",
                    collapsed ? "absolute top-1.5 right-1.5" : "ml-auto",
                  )}
                >
                  {unread}
                </span>
              ) : null}
            </Link>
          );
        })}

        <div className="my-3 border-t border-sidebar-border" />

        {NAV_SECONDARY.map((item) => {
          const Icon = secondaryIcons[item.href] ?? Settings;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                collapsed && "justify-center px-0",
              )}
              title={item.label}
            >
              <Icon className="size-5 shrink-0" />
              {!collapsed ? <span>{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
