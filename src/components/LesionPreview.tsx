"use client";

import type { LesionClassCode } from "@/types/lesion";
import { cn } from "@/lib/utils";

interface LesionPreviewProps {
  imageUrl?: string;
  seed: number;
  lesionClass: LesionClassCode;
  showReticle?: boolean;
  showHeatmap?: boolean;
  zoom?: number;
  className?: string;
}

const PALETTES: Record<
  LesionClassCode,
  { skin: string; skinEdge: string; outer: string; inner: string; core: string }
> = {
  mel: {
    skin: "#f2d2be",
    skinEdge: "#ddb398",
    outer: "#733e2f",
    inner: "#3b1b15",
    core: "#170a08",
  },
  bcc: {
    skin: "#f5d7ca",
    skinEdge: "#e0b7a5",
    outer: "#d6827a",
    inner: "#b85656",
    core: "#8c3339",
  },
  akiec: {
    skin: "#f5dac9",
    skinEdge: "#e2b9a1",
    outer: "#d88e6d",
    inner: "#bf6f50",
    core: "#9d5239",
  },
  nv: {
    skin: "#efd0ba",
    skinEdge: "#d9b093",
    outer: "#9c6646",
    inner: "#6d4128",
    core: "#492815",
  },
  bkl: {
    skin: "#eed0bc",
    skinEdge: "#d7b097",
    outer: "#a87954",
    inner: "#7b5336",
    core: "#573721",
  },
  vasc: {
    skin: "#f5d9cf",
    skinEdge: "#e3b9ab",
    outer: "#c44956",
    inner: "#982536",
    core: "#6a1320",
  },
  df: {
    skin: "#f1d3bf",
    skinEdge: "#dcb398",
    outer: "#b27a5f",
    inner: "#8a5741",
    core: "#edd1bf",
  },
};

export function LesionPreview({
  imageUrl,
  seed,
  lesionClass,
  showReticle = false,
  showHeatmap = false,
  zoom = 1,
  className = "h-24 w-24",
}: LesionPreviewProps) {
  const palette = PALETTES[lesionClass];
  const irregular = lesionClass === "mel" || lesionClass === "bcc" || lesionClass === "akiec";
  const rot = (seed * 37) % 360;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-subtle)] shrink-0",
        className
      )}
    >
      <div
        className="h-full w-full transition-transform duration-300 ease-out"
        style={{ transform: `scale(${zoom})` }}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={`Skin lesion preview (${lesionClass})`}
            className="h-full w-full object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 160 160"
            className="h-full w-full"
            role="img"
            aria-label={`Simulated dermoscopy view for ${lesionClass}`}
          >
            <defs>
              <radialGradient id={`skin-${seed}-${lesionClass}`} cx="50%" cy="48%" r="72%">
                <stop offset="0%" stopColor={palette.skin} />
                <stop offset="100%" stopColor={palette.skinEdge} />
              </radialGradient>
              <radialGradient id={`lesion-${seed}-${lesionClass}`} cx="44%" cy="44%" r="58%">
                <stop offset="0%" stopColor={palette.core} />
                <stop offset="52%" stopColor={palette.inner} />
                <stop offset="88%" stopColor={palette.outer} stopOpacity="0.9" />
                <stop offset="100%" stopColor={palette.outer} stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`heat-${seed}-${lesionClass}`} cx="48%" cy="48%" r="48%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.72" />
                <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.48" />
                <stop offset="80%" stopColor="#10b981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="160" height="160" fill={`url(#skin-${seed}-${lesionClass})`} />

            {/* Subtle organic skin pores & micro-lines */}
            <g opacity="0.14" stroke="#8b5e47" strokeWidth="0.6" fill="none">
              <path d="M10 38 Q 80 46 150 32" />
              <path d="M12 118 Q 76 110 148 125" />
              <path d="M35 12 Q 44 80 28 148" />
            </g>
            <g opacity="0.2" fill="#8b5e47">
              <circle cx="24" cy="28" r="1.2" />
              <circle cx="128" cy="34" r="1.4" />
              <circle cx="34" cy="126" r="1.1" />
              <circle cx="124" cy="118" r="1.3" />
              <circle cx="96" cy="22" r="1" />
            </g>

            {/* Lesion body */}
            <g transform={`translate(80, 80) rotate(${rot})`}>
              {irregular ? (
                <>
                  <path
                    d="M-32,-14 C-38,-34 -10,-44 14,-34 C38,-24 44,8 28,28 C12,46 -22,38 -34,18 C-44,2 -28,-4 -32,-14 Z"
                    fill={`url(#lesion-${seed}-${lesionClass})`}
                  />
                  <path
                    d="M-15,-10 C-18,-22 4,-25 16,-15 C25,-5 19,17 4,21 C-11,23 -20,8 -15,-10 Z"
                    fill={palette.core}
                    opacity="0.72"
                  />
                  <circle cx="17" cy="-11" r="4" fill={palette.outer} opacity="0.7" />
                  <circle cx="-18" cy="14" r="3" fill={palette.inner} opacity="0.65" />
                </>
              ) : (
                <>
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="30"
                    ry="25"
                    fill={`url(#lesion-${seed}-${lesionClass})`}
                  />
                  <ellipse
                    cx="-2"
                    cy="-1"
                    rx="14"
                    ry="11"
                    fill={palette.core}
                    opacity="0.52"
                  />
                </>
              )}
            </g>

            {/* Optional Model Attention Heatmap Overlay */}
            {showHeatmap && (
              <circle
                cx="80"
                cy="80"
                r="52"
                fill={`url(#heat-${seed}-${lesionClass})`}
              />
            )}
          </svg>
        )}
      </div>

      {showReticle && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-3/5 w-3/5 rounded-full border border-dashed border-teal-200/90 shadow-[0_0_0_9999px_rgba(11,27,43,0.14)]" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-teal-200/40" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-teal-200/40" />
          {/* the scale only holds for the drawing; a photo's real scale is unknown */}
          {!imageUrl && (
            <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 font-mono text-[9px] text-teal-100 backdrop-blur-xs">
              10mm
            </span>
          )}
        </div>
      )}
    </div>
  );
}
