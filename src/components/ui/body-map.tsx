"use client";

import * as React from "react";
import { RotateCw } from "lucide-react";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";
import type { TriageLevel } from "@/components/ui/status-badge";

export type BodySide = "front" | "back";
export type BodySilhouette = "female" | "male";

export interface BodyMapPin {
  id: string;
  label: string;
  region: string;
  side: BodySide;
  x: number;
  y: number;
  level: TriageLevel;
}

const BM_TEXT = {
  en: { front: "Front", back: "Back", female: "Female", male: "Male", flip: "Flip body view", frontView: "Front view", backView: "Back view", tap: "• Tap to mark spot", monitor: "Monitor", check_soon: "Check soon", see_doctor: "See doctor", uncertain: "Uncertain" },
  bn: { front: "সামনে", back: "পেছনে", female: "নারী", male: "পুরুষ", flip: "শরীর ঘোরান", frontView: "সামনের দিক", backView: "পেছনের দিক", tap: "• দাগ চিহ্নিত করতে ট্যাপ করুন", monitor: "পর্যবেক্ষণ", check_soon: "শিগগির দেখান", see_doctor: "ডাক্তার দেখান", uncertain: "অনিশ্চিত" },
} as const;

interface BodyMapProps {
  pins?: BodyMapPin[];
  selectedPinId?: string;
  onSelectPin?: (pin: BodyMapPin) => void;
  selectable?: boolean;
  draftLocation?: { x: number; y: number; side: BodySide; region: string } | null;
  onPickLocation?: (coords: { x: number; y: number; side: BodySide; region: string }) => void;
  /** which side to show first */
  initialSide?: BodySide;
  className?: string;
}

const PIN_COLOR: Record<TriageLevel, string> = {
  monitor: "#16A34A",
  check_soon: "#D97706",
  see_doctor: "#DC2626",
  uncertain: "#64748B",
};

function inferRegion(x: number, y: number, side: BodySide): string {
  if (y < 16) return side === "front" ? "Face / Neck" : "Back of Head / Neck";
  if (y < 46) {
    if (x < 33) return side === "front" ? "Right Arm / Shoulder" : "Left Arm / Shoulder";
    if (x > 67) return side === "front" ? "Left Arm / Shoulder" : "Right Arm / Shoulder";
    return side === "front" ? "Chest / Upper Torso" : "Upper Back";
  }
  if (y < 58) return side === "front" ? "Abdomen" : "Lower Back";
  return x < 50
    ? side === "front"
      ? "Right Leg"
      : "Left Leg"
    : side === "front"
    ? "Left Leg"
    : "Right Leg";
}

type Zone = { id: string; d: string; mirror?: boolean; box: [number, number, number, number] };

/** Limb paths are drawn on the right of the viewBox (0 0 200 400) and mirrored for the left. */
function buildZones(kind: BodySilhouette): Zone[] {
  const f = kind === "female";
  const ax = f ? -4 : 0; // arm offset for the narrower female shoulders
  const shift = (d: string) =>
    d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_m, x: string, y: string) => `${+x + ax} ${y}`);
  const torso = f
    ? "M75 75 C82 70 91 68 100 68 C109 68 118 70 125 75 C132 79 134 87 133 97 L131 120 C130 134 126 146 126 158 C126 172 134 186 133 206 C121 213 110 217 100 219 C90 217 79 213 67 206 C66 186 74 172 74 158 C74 146 70 134 69 120 L67 97 C66 87 68 79 75 75 Z"
    : "M72 74 C80 69 90 68 100 68 C110 68 120 69 128 74 C136 78 138 86 137 96 L134 128 C132 146 130 160 131 176 C132 190 130 200 127 206 C118 212 109 216 100 218 C91 216 82 212 73 206 C70 200 68 190 69 176 C70 160 68 146 66 128 L63 96 C62 86 64 78 72 74 Z";

  const zs: Zone[] = [
    { id: "head", d: "M100 16 C112 16 119 26 119 38 C119 50 111 60 100 60 C89 60 81 50 81 38 C81 26 88 16 100 16 Z", box: [80, 14, 120, 60] },
    { id: "neck", d: "M92 57 L108 57 L109 70 C104 72 96 72 91 70 Z", box: [90, 57, 110, 71] },
    { id: "torso", d: torso, box: [62, 68, 138, 206] },
  ];
  const limbs: Zone[] = [
    {
      id: "upperArm",
      d: shift("M131 77 C141 80 146 88 147 100 L151 140 C151 146 140 147 139 141 L135 104 C134 94 133 85 131 77 Z"),
      box: [126 + ax, 76, 152 + ax, 143],
    },
    { id: "foreArm", d: shift("M139 145 L151 144 L158 192 C158 197 149 198 148 193 Z"), box: [134 + ax, 143, 159 + ax, 197] },
    { id: "hand", d: shift("M148 197 C154 195 160 197 161 203 L162 214 C162 220 153 222 151 216 Z"), box: [143 + ax, 195, 163 + ax, 222] },
    {
      id: "thigh",
      d: f
        ? "M101.5 222 C112 219 123 215 132.5 209.5 C133 234 128 262 122 290 L105 290 C103 264 101.5 242 101.5 222 Z"
        : "M101.5 221 C110 219 119 215 127.5 209.5 C129 234 125 262 121 290 L105 290 C103 264 101.5 242 101.5 221 Z",
      box: [100, 208, 131, 291],
    },
    { id: "shin", d: "M105 293 L121 293 C121 320 119 348 117 370 L108 370 C107 348 105 320 105 293 Z", box: [104, 292, 122, 371] },
    { id: "foot", d: "M107 373 L118 373 C120 380 125 384 124 388 C121 391 109 391 106 388 Z", box: [105, 372, 126, 392] },
  ];
  for (const l of limbs) {
    zs.push({ ...l, id: `${l.id}-r` });
    zs.push({ ...l, id: `${l.id}-l`, mirror: true, box: [200 - l.box[2], l.box[1], 200 - l.box[0], l.box[3]] });
  }
  return zs;
}

const FEMALE_ZONES = buildZones("female");
const MALE_ZONES = buildZones("male");

function zoneAt(zones: Zone[], x: number, y: number): string | null {
  // limbs before the torso, whose box overlaps the upper arms
  const ordered = [...zones.filter((z) => z.id !== "torso"), ...zones.filter((z) => z.id === "torso")];
  const hit = ordered.find((z) => x >= z.box[0] && x <= z.box[2] && y >= z.box[1] && y <= z.box[3]);
  return hit ? hit.id : null;
}

export function BodyMap({
  pins = [],
  selectedPinId,
  onSelectPin,
  selectable = false,
  draftLocation = null,
  onPickLocation,
  initialSide = "front",
  className,
}: BodyMapProps) {
  const tx = BM_TEXT[useLocale() === "bn" ? "bn" : "en"];
  const [side, setSide] = React.useState<BodySide>(initialSide);
  const [silhouette, setSilhouette] = React.useState<BodySilhouette>("female");

  const visiblePins = pins.filter((p) => p.side === side);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!selectable || !onPickLocation) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const clampedX = Math.max(10, Math.min(90, x));
    const clampedY = Math.max(5, Math.min(95, y));
    onPickLocation({
      x: clampedX,
      y: clampedY,
      side,
      region: inferRegion(clampedX, clampedY, side),
    });
  };

  const zones = silhouette === "female" ? FEMALE_ZONES : MALE_ZONES;
  const selectedPin = visiblePins.find((p) => p.id === selectedPinId);
  const activeZone = selectedPin ? zoneAt(zones, (selectedPin.x / 100) * 200, (selectedPin.y / 100) * 400) : null;
  const gid = React.useId().replace(/:/g, "");

  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6 space-y-4 shadow-[var(--shadow-soft)]",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-[var(--surface-subtle)] p-1">
          {(["front", "back"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSide(s)}
              aria-pressed={side === s}
              className={cn(
                "rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                side === s ? "bg-[var(--primary)] text-white" : "text-[var(--muted)] hover:text-[var(--ink)]"
              )}
            >
              {tx[s]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-full bg-[var(--surface-subtle)] p-1">
            {(["female", "male"] as const).map((sil) => (
              <button
                key={sil}
                type="button"
                onClick={() => setSilhouette(sil)}
                aria-pressed={silhouette === sil}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                  silhouette === sil ? "bg-[var(--surface)] text-[var(--ink)] shadow-xs" : "text-[var(--muted)]"
                )}
              >
                {tx[sil]}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSide((prev) => (prev === "front" ? "back" : "front"))}
            aria-label={tx.flip}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-strong)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="relative mx-auto max-w-[280px] overflow-hidden rounded-2xl bg-[radial-gradient(80%_60%_at_50%_35%,var(--primary-tint),var(--surface-subtle)_70%)] px-4 pb-3 pt-5">
        <svg
          viewBox="0 0 200 400"
          onClick={handleSvgClick}
          role="img"
          aria-label={side === "front" ? tx.frontView : tx.backView}
          className={cn("relative h-auto w-full select-none", selectable && "cursor-crosshair")}
        >
          <defs>
            <linearGradient id={`${gid}-shade`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0b3a8f" stopOpacity="0.10" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.0" />
              <stop offset="100%" stopColor="#0b3a8f" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          {/* floor shadow */}
          <ellipse cx="100" cy="392" rx="46" ry="5" className="fill-[#0b3a8f]/10 dark:fill-black/40" />

          {/* body zones: one shape per region, separated by thin gaps */}
          <g className="stroke-[var(--surface-subtle)]" strokeWidth="2.2" strokeLinejoin="round">
            {zones.map((z) => (
              <path
                key={z.id}
                d={z.d}
                transform={z.mirror ? "translate(200 0) scale(-1 1)" : undefined}
                className={cn(
                  "transition-colors duration-300",
                  activeZone === z.id
                    ? "fill-[#b9d8fb] dark:fill-[#1f4f8f]"
                    : "fill-[#dbe8f8] dark:fill-[#1a2a44]"
                )}
              />
            ))}
          </g>
          {/* soft side shading for volume */}
          <g pointerEvents="none" fill={`url(#${gid}-shade)`}>
            {zones.map((z) => (
              <path key={z.id} d={z.d} transform={z.mirror ? "translate(200 0) scale(-1 1)" : undefined} />
            ))}
          </g>

          {/* anatomy hints */}
          <g pointerEvents="none" fill="none" strokeLinecap="round" className="stroke-[#7fa6d6] dark:stroke-[#3d5f8f]" strokeOpacity="0.55" strokeWidth="1.1">
            {side === "front" ? (
              <>
                <path d="M84 80 Q92 84 99 82 M116 80 Q108 84 101 82" />
                <path d="M100 98 L100 176" strokeDasharray="1.5 3" />
                <circle cx="100" cy="166" r="1.4" className="fill-[#7fa6d6] stroke-none" />
              </>
            ) : (
              <>
                <path d="M100 74 L100 198" strokeDasharray="2.5 2.5" />
                <path d="M80 96 Q86 112 94 116 M120 96 Q114 112 106 116" />
                <path d="M86 192 Q100 200 114 192" />
              </>
            )}
          </g>

          {visiblePins.map((pin) => {
            const cx = (pin.x / 100) * 200;
            const cy = (pin.y / 100) * 400;
            const selected = pin.id === selectedPinId;
            return (
              <g
                key={pin.id}
                onClick={(ev) => {
                  ev.stopPropagation();
                  onSelectPin?.(pin);
                }}
                className="cursor-pointer"
              >
                {selected && (
                  <circle cx={cx} cy={cy} r="7" fill="none" stroke={PIN_COLOR[pin.level]} strokeWidth="1.5">
                    <animate attributeName="r" values="7;15" dur="1.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle cx={cx} cy={cy} r={selected ? 7 : 5.5} fill={PIN_COLOR[pin.level]} stroke="#FFFFFF" strokeWidth="2.2" />
                <title>{`${pin.label} (${pin.region})`}</title>
              </g>
            );
          })}

          {draftLocation && draftLocation.side === side && (
            <g>
              <circle cx={(draftLocation.x / 100) * 200} cy={(draftLocation.y / 100) * 400} r="11" fill="var(--primary)" opacity="0.25" />
              <circle cx={(draftLocation.x / 100) * 200} cy={(draftLocation.y / 100) * 400} r="5.5" fill="var(--primary)" stroke="#FFFFFF" strokeWidth="2" />
            </g>
          )}
        </svg>

        <span className="mt-1 block text-center text-[11px] font-semibold text-[var(--muted)]">
          {side === "front" ? tx.frontView : tx.backView} {selectable ? tx.tap : ""}
        </span>
      </div>


      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[var(--muted)]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#16A34A]" /> {tx.monitor}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#D97706]" /> {tx.check_soon}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#DC2626]" /> {tx.see_doctor}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#64748B]" /> {tx.uncertain}
        </span>
      </div>
    </div>
  );
}
