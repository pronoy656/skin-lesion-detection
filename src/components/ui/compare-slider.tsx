"use client";

import * as React from "react";
import { MoveHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface CompareSliderProps {
  beforeLabel?: string;
  afterLabel?: string;
  beforeContent: React.ReactNode;
  afterContent: React.ReactNode;
  initialPosition?: number;
  className?: string;
}

export function CompareSlider({
  beforeLabel = "3 months ago",
  afterLabel = "Today",
  beforeContent,
  afterContent,
  initialPosition = 50,
  className,
}: CompareSliderProps) {
  const [position, setPosition] = React.useState(initialPosition);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(5, Math.min(95, Math.round(pct))));
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) updateFromClientX(e.clientX);
      }}
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-subtle)] shadow-[var(--shadow-soft)] select-none touch-none cursor-ew-resize",
        className
      )}
    >
      {/* After layer (full) */}
      <div className="absolute inset-0">{afterContent}</div>

      {/* Before layer (clipped) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {beforeContent}
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[var(--primary)]/90 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
        {afterLabel}
      </span>

      {/* Divider + Handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-sm"
        style={{ left: `${position}%` }}
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after comparison slider"
          aria-valuemin={5}
          aria-valuemax={95}
          aria-valuenow={position}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setPosition((p) => Math.max(5, p - 5));
            if (e.key === "ArrowRight") setPosition((p) => Math.min(95, p + 5));
          }}
          className="pointer-events-auto absolute top-1/2 -left-5 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[var(--ink)] shadow-md ring-1 ring-black/10 focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
        >
          <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
