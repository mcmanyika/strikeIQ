"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DEMO_STOCKS } from "@/lib/demo/stocks";
import { DEMO_SIGNAL_HISTORY } from "@/lib/demo/history";
import { SIGNAL_WEIGHTS } from "@/config/app";
import { useAuthStore } from "@/stores/auth-store";

export default function AdminPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setRole = useAuthStore((s) => s.setRole);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    if (user?.role !== "admin") {
      // Demo convenience: allow elevating for local exploration
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated) return null;

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-4">
        <h1 className="text-2xl font-semibold">Admin access required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This route is role-protected. For local demo exploration you can
          elevate your session — never do this in production without server-side
          authorization.
        </p>
        <div className="mt-6 flex gap-2">
          <Button onClick={() => setRole("admin")}>Elevate demo role</Button>
          <Button variant="outline" render={<Link href="/dashboard" />}>
            Back
          </Button>
        </div>
      </div>
    );
  }

  const metrics = [
    { label: "Registered users (demo)", value: "1,248" },
    { label: "Active subscribers (demo)", value: "312" },
    { label: "MRR (demo assumption)", value: "$18,420" },
    { label: "Tracked symbols", value: String(DEMO_STOCKS.length) },
    { label: "Signals in history", value: String(DEMO_SIGNAL_HISTORY.length) },
    { label: "Worker status", value: "Scaffolded" },
    { label: "Data freshness", value: "Demo / static" },
    { label: "System errors", value: "0 open" },
  ];

  return (
    <div className="mx-auto min-h-dvh w-full max-w-5xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Administration
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Demo metrics only. Sensitive operations require server-side admin
            authorization in production.
          </p>
        </div>
        <Button variant="outline" render={<Link href="/dashboard" />}>
          Exit admin
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-border bg-card p-4"
          >
            <p className="text-xs text-muted-foreground">{m.label}</p>
            <p className="mt-2 text-xl font-semibold">{m.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Experimental scoring weights</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Unvalidated research assumptions — not presented as profit odds.
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {Object.entries(SIGNAL_WEIGHTS).map(([key, value]) => (
            <li key={key} className="flex justify-between gap-3">
              <span className="capitalize text-muted-foreground">
                {key.replace(/([A-Z])/g, " $1")}
              </span>
              <span className="font-medium tabular-nums">
                {(value * 100).toFixed(0)}%
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Admin actions (demo stubs)</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            "Manage users",
            "Configure thresholds",
            "Pause signal generation",
            "Toggle demo mode",
            "Review audit logs",
          ].map((action) => (
            <Button key={action} variant="outline" disabled>
              {action}
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}
