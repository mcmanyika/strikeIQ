"use client";

import { Bell } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils/format";
import { useAlertsStore } from "@/stores/alerts-store";
import { cn } from "@/lib/utils";
import type { Assessment } from "@/types";

function guessAssessment(title: string): Assessment | null {
  if (title.includes("CALL")) return "CALL";
  if (title.includes("PUT")) return "PUT";
  if (title.includes("WAIT") || title.includes("earnings")) return "WAIT";
  return null;
}

export default function AlertsPage() {
  const alerts = useAlertsStore((s) => s.alerts);
  const markRead = useAlertsStore((s) => s.markRead);
  const markAllRead = useAlertsStore((s) => s.markAllRead);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Alerts</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Concise updates — review analysis before acting.
          </p>
        </div>
        {alerts.some((a) => !a.read) ? (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            Mark all read
          </Button>
        ) : null}
      </div>

      {alerts.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-6" />}
          title="No alerts yet"
          description="When setups change on your watchlist, they'll show up here."
        />
      ) : (
        <div className="divide-y divide-border rounded-lg border border-border bg-card">
          {alerts.map((alert) => {
            const assessment = guessAssessment(alert.title);
            return (
              <button
                key={alert.id}
                type="button"
                onClick={() => markRead(alert.id)}
                className={cn(
                  "w-full px-3 py-2.5 text-left transition-colors hover:bg-muted/40",
                  !alert.read && "bg-muted/30",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {alert.body}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDateTime(alert.createdAt)}
                      {alert.isDemo ? " · Demo" : ""}
                    </p>
                  </div>
                  {assessment ? (
                    <AssessmentBadge assessment={assessment} size="sm" />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
