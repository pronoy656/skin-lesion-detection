import * as React from "react";
import { AlertCircle, CheckCircle2, Clock, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type TriageLevel = "monitor" | "check_soon" | "see_doctor" | "uncertain";
export type ReviewStatus = "pending" | "reviewed" | "follow_up_required";

const TRIAGE_CONFIG: Record<
  TriageLevel,
  { label: string; classes: string; dot: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  monitor: {
    label: "Monitor at Home",
    classes:
      "bg-[#16A34A]/10 text-[#15803D] dark:text-[#4ADE80] ring-1 ring-[#16A34A]/25",
    dot: "bg-[#16A34A]",
    Icon: CheckCircle2,
  },
  check_soon: {
    label: "Check Within a Few Weeks",
    classes:
      "bg-[#D97706]/10 text-[#B45309] dark:text-[#FBBF24] ring-1 ring-[#D97706]/25",
    dot: "bg-[#D97706]",
    Icon: Clock,
  },
  see_doctor: {
    label: "See a Dermatologist Soon",
    classes:
      "bg-[#DC2626]/10 text-[#B91C1C] dark:text-[#F87171] ring-1 ring-[#DC2626]/25",
    dot: "bg-[#DC2626]",
    Icon: AlertCircle,
  },
  uncertain: {
    label: "Retake or Consult",
    classes:
      "bg-[#64748B]/12 text-[#475569] dark:text-[#CBD5E1] ring-1 ring-[#64748B]/25",
    dot: "bg-[#64748B]",
    Icon: HelpCircle,
  },
};

const REVIEW_CONFIG: Record<ReviewStatus, { label: string; classes: string; dot: string }> = {
  pending: {
    label: "Pending Review",
    classes: "bg-[#0F766E]/10 text-[#0F766E] dark:text-[#2DD4BF] ring-1 ring-[#0F766E]/25",
    dot: "bg-[#0F766E]",
  },
  reviewed: {
    label: "Reviewed",
    classes: "bg-[#16A34A]/10 text-[#15803D] dark:text-[#4ADE80] ring-1 ring-[#16A34A]/25",
    dot: "bg-[#16A34A]",
  },
  follow_up_required: {
    label: "Follow-up Required",
    classes: "bg-[#D97706]/10 text-[#B45309] dark:text-[#FBBF24] ring-1 ring-[#D97706]/25",
    dot: "bg-[#D97706]",
  },
};

export function TriageStatusBadge({
  level,
  labelOverride,
  showIcon = true,
  className,
}: {
  level: TriageLevel;
  labelOverride?: string;
  showIcon?: boolean;
  className?: string;
}) {
  const cfg = TRIAGE_CONFIG[level];
  const Icon = cfg.Icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
        cfg.classes,
        className
      )}
    >
      {showIcon ? (
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", cfg.dot)} />
      )}
      <span>{labelOverride ?? cfg.label}</span>
    </span>
  );
}

export function ReviewStatusBadge({
  status,
  className,
}: {
  status: ReviewStatus;
  className?: string;
}) {
  const cfg = REVIEW_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        cfg.classes,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", cfg.dot)} />
      <span>{cfg.label}</span>
    </span>
  );
}
