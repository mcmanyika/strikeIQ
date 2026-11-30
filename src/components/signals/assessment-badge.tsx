import { ArrowDownRight, ArrowUpRight, PauseCircle } from "lucide-react";
import type { Assessment, SetupStatus } from "@/types";
import { cn } from "@/lib/utils";

const assessmentConfig = {
  CALL: {
    label: "CALL",
    icon: ArrowUpRight,
  },
  PUT: {
    label: "PUT",
    icon: ArrowDownRight,
  },
  WAIT: {
    label: "WAIT",
    icon: PauseCircle,
  },
} as const;

const statusLabels: Record<SetupStatus, string> = {
  DEVELOPING: "Developing",
  AWAITING_CONFIRMATION: "Awaiting confirmation",
  CONDITIONS_MET: "Conditions met",
  INVALIDATED: "Invalidated",
  INSUFFICIENT_DATA: "Insufficient data",
};

export function AssessmentBadge({
  assessment,
  size = "md",
  className,
}: {
  assessment: Assessment;
  size?: "sm" | "md";
  className?: string;
}) {
  const config = assessmentConfig[assessment];
  const Icon = config.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border border-border bg-background font-medium tracking-wide text-foreground",
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs",
        assessment === "WAIT" && "text-muted-foreground",
        className,
      )}
    >
      <Icon className={size === "sm" ? "size-3" : "size-3.5"} aria-hidden />
      {config.label}
    </span>
  );
}

export function SetupStatusLabel({ status }: { status: SetupStatus }) {
  return (
    <span className="text-xs text-muted-foreground">{statusLabels[status]}</span>
  );
}
