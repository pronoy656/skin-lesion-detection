import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonBase = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-[-0.005em] transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out cursor-pointer select-none hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
  {
    variants: {
      variant: {
        primary:
          "bg-[linear-gradient(180deg,var(--primary-bright),var(--primary))] text-[var(--primary-ink)] shadow-[0_12px_30px_-10px_var(--glow),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_16px_36px_-10px_var(--glow),inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-105",
        secondary:
          "bg-[var(--surface-subtle)] text-[var(--ink)] hover:bg-[var(--primary-tint)] hover:text-[var(--primary)]",
        outline:
          "border border-[var(--line)] bg-[var(--glass)] text-[var(--ink)] shadow-[var(--shadow-soft)] backdrop-blur-md hover:border-[var(--line-strong)] hover:bg-[var(--surface)]",
        ghost:
          "text-[var(--ink-2)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]",
        coral:
          "bg-[var(--accent-coral)] text-white shadow-sm hover:brightness-95",
        danger:
          "bg-[#DC2626] text-white shadow-sm hover:bg-[#B91C1C]",
        inverse:
          "bg-[var(--band-ink)] text-[var(--band)] hover:bg-white",
      },
      size: {
        sm: "h-9 px-4 text-[13px]",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-[15px] sm:h-[3.25rem] sm:px-7",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

/** cva + tailwind-merge so callers can override display, width, etc. */
export function buttonVariants(props?: Parameters<typeof buttonBase>[0]) {
  return cn(buttonBase(props));
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonBase> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
