import { Suspense } from "react";
import { ChatWidgetLazy } from "@/components/chat/chat-widget-lazy";
import { AuthGate } from "@/components/layout/auth-gate";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";

/** Auth restore / client chrome — not expected to be instant. */
export const instant = false;

function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <div className="flex min-h-dvh bg-background">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader />
          <main className="flex-1 px-3 py-3 pb-20 md:px-5 md:py-4 md:pb-6">
            {children}
          </main>
          <MobileNav />
          <ChatWidgetLazy />
        </div>
      </div>
    </AuthGate>
  );
}

function ShellFallback() {
  return (
    <div className="flex min-h-dvh bg-background">
      <div className="hidden w-52 border-r border-border md:block" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-11 border-b border-border" />
        <main className="flex-1 px-3 py-3 md:px-5 md:py-4">
          <div className="mx-auto w-full max-w-5xl space-y-3">
            <div className="h-6 w-40 animate-pulse rounded bg-muted" />
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-lg border border-border bg-card"
                />
              ))}
            </div>
            <div className="h-24 animate-pulse rounded-lg border border-border bg-card" />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
