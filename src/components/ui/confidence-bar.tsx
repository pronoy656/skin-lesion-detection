"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { MODEL_CONFIG } from "@/config/model";
import { cn } from "@/lib/utils";
import type { TriageLevel } from "@/components/ui/status-badge";

interface ConfidenceBarProps {
  label: string;
  /** Value between 0 and 1 (or 0-100 if isPercentage=true) */
  confidence: number;
  isPercentage?: boolean;
  level?: TriageLevel;
  threshold?: number;
  className?: string;
}

const BAR_COLORS: Record<TriageLevel, string> = {
  monitor: "bg-[#16A34A]",
  check_soon: "bg-[#D97706]",
  see_doctor: "bg-[#DC2626]",
  uncertain: "bg-[#64748B]",
};

export function ConfidenceBar({
  label,
  confidence,
  isPercentage = false,
  level = "monitor",
  threshold = MODEL_CONFIG.confidenceThreshold,
  className,
}: ConfidenceBarProps) {
  const normalized = isPercentage ? confidence / 100 : confidence;
  const pct = Math.max(0, Math.min(100, Math.round(normalized * 100)));
  const isLowConfidence = normalized < threshold;
  const barTone = isLowConfidence ? BAR_COLORS.uncertain : BAR_COLORS[level];

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span
          className={cn(
            "font-medium",
            isLowConfidence ? "text-[var(--muted)]" : "text-[var(--ink)]"
          )}
        >
          {isLowConfidence ? "Uncertain — low model confidence" : label}
        </span>
        <span className="font-semibold tabular-nums text-xs text-[var(--muted)]">
          {pct}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${pct}% confidence`}
        className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={cn("h-full rounded-full", barTone)}
        />
      </div>
    </div>
  );
}
