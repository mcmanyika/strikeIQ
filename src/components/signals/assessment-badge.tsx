import { ArrowDownRight, ArrowUpRight, PauseCircle } from "lucide-react";
import type { Assessment, SetupStatus } from "@/types";
import { cn } from "@/lib/utils";

const assessmentConfig = {
  CALL: {
    label: "CALL SETUP",
    icon: ArrowUpRight,
    className: "bg-bullish/15 text-bullish border-bullish/30",
  },
  PUT: {
    label: "PUT SETUP",
    icon: ArrowDownRight,
    className: "bg-bearish/15 text-bearish border-bearish/30",
  },
  WAIT: {
    label: "WAIT",
    icon: PauseCircle,
    className: "bg-caution/15 text-caution border-caution/30",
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
        "inline-flex items-center gap-1 rounded-full border font-semibold tracking-wide",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs",
        config.className,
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
    <span className="text-sm text-muted-foreground">{statusLabels[status]}</span>
  );
}
