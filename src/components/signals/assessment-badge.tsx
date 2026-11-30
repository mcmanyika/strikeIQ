import { ArrowDownRight, ArrowUpRight, PauseCircle } from "lucide-react";
import type { Assessment, SetupStatus } from "@/types";
import { cn } from "@/lib/utils";

const assessmentConfig = {
  CALL: {
    label: "CALL",
    icon: ArrowUpRight,
    className: "border-bullish/30 bg-bullish/15 text-bullish",
  },
  PUT: {
    label: "PUT",
    icon: ArrowDownRight,
    className: "border-bearish/30 bg-bearish/15 text-bearish",
  },
  WAIT: {
    label: "WAIT",
    icon: PauseCircle,
    className: "border-caution/30 bg-caution/15 text-caution",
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
        "inline-flex items-center gap-1 rounded border font-medium tracking-wide",
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs",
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
    <span className="text-xs text-muted-foreground">{statusLabels[status]}</span>
  );
}
