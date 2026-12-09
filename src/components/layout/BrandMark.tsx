import * as React from "react";
import { cn } from "@/lib/utils";

/** Logo mark: a lens ring framing an off-centre spot. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.8rem] bg-[linear-gradient(140deg,var(--primary-bright),var(--primary))] text-white shadow-[0_8px_20px_-8px_var(--glow)]",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-[62%] w-[62%]" fill="none">
        <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.9" />
        <path
          d="M12 3.75v2.1M12 18.15v2.1M3.75 12h2.1M18.15 12h2.1"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M10.2 9.6c1.5-1 3.6-.5 4.1 1.1.5 1.5-.3 3.4-1.9 3.7-1.7.4-3.3-.4-3.5-2-.1-1.1.4-2.2 1.3-2.8Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}
