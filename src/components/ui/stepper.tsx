import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: string;
  label: string;
}

interface StepperProps {
  steps: StepItem[];
  currentStepIndex: number;
  className?: string;
}

export function Stepper({ steps, currentStepIndex, className }: StepperProps) {
  const pct =
    steps.length > 1
      ? Math.round((currentStepIndex / (steps.length - 1)) * 100)
      : 100;

  return (
    <div className={cn("space-y-3", className)} aria-label="Progress">
      {/* Mobile-first compact progress bar */}
      <div className="flex items-center justify-between text-xs font-semibold sm:hidden">
        <span className="text-[var(--primary)]">
          Step {currentStepIndex + 1} of {steps.length}
        </span>
        <span className="text-[var(--ink)]">
          {steps[currentStepIndex]?.label}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)] sm:hidden">
        <div
          className="h-full rounded-full bg-[var(--primary)] transition-all duration-300"
          style={{ width: `${Math.max(12, pct)}%` }}
        />
      </div>

      {/* Desktop labeled steps */}
      <ol className="hidden sm:flex items-center justify-between gap-2">
        {steps.map((step, index) => {
          const done = index < currentStepIndex;
          const active = index === currentStepIndex;
          return (
            <li key={step.id} className="flex flex-1 items-center gap-2 last:flex-none">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
                    done
                      ? "bg-[var(--primary)] text-white"
                      : active
                      ? "bg-[var(--primary-tint)] text-[var(--primary)] ring-2 ring-[var(--primary)]"
                      : "bg-[var(--surface-subtle)] text-[var(--muted)]"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <span
                  className={cn(
                    "text-xs font-semibold whitespace-nowrap",
                    active ? "text-[var(--ink)]" : "text-[var(--muted)]"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 flex-1 rounded-full transition-colors",
                    done ? "bg-[var(--primary)]" : "bg-[var(--surface-subtle)]"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
