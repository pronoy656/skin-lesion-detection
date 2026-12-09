import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-[0.01em] transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[var(--surface-subtle)] text-[var(--ink-2)] ring-1 ring-inset ring-[var(--line)]",
        teal: "bg-[var(--primary-tint)] text-[var(--primary)] ring-1 ring-inset ring-[var(--primary)]/15",
        coral: "bg-[#F97360]/15 text-[#D94F3C] dark:text-[#FB8574]",
        outline:
          "border border-[var(--line-strong)] bg-transparent text-[var(--ink-2)]",
        slate: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
