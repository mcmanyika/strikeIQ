import { Suspense } from "react";
import { ChatWidget } from "@/components/chat/chat-widget";
import { AuthGate } from "@/components/layout/auth-gate";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";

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
          <ChatWidget />
        </div>
      </div>
    </AuthGate>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-background text-sm text-muted-foreground">
          Loading StrikeIQ…
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
