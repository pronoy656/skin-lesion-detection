"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useTx } from "@/components/auth/fields";
import type { CaseStatus, LesionCase, LesionClassCode, RiskLevel } from "@/types/lesion";

export { useTx };

/* ------------------------------------------------------------------
   Shared building blocks for the patient, doctor and admin dashboards.
   Everything here is bilingual (EN / BN) and uses the site tokens.
   ------------------------------------------------------------------ */

/** The demo data set is frozen around this day, so "days ago" stays stable. */
export const DEMO_TODAY = "2026-12-09 10:00";

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

/* ---------- numbers & dates ---------- */

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function digits(value: string | number, bn: boolean): string {
  const s = String(value);
  return bn ? s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]) : s;
}

export function num(value: number, bn: boolean, fractionDigits = 0): string {
  const s = value.toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return digits(s, bn);
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_BN = ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলাই", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];

function parts(ts: string) {
  const [date, time = "00:00"] = ts.split(" ");
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return { y, m, d, hh, mm };
}

/** "8 Dec" / "৮ ডিসে" (no Date object, so server and client always agree) */
export function fmtDate(ts: string, bn: boolean, withYear = false): string {
  const { y, m, d } = parts(ts);
  const month = (bn ? MONTHS_BN : MONTHS_EN)[m - 1];
  return digits(`${d} ${month}${withYear ? ` ${y}` : ""}`, bn);
}

export function fmtDateTime(ts: string, bn: boolean): string {
  const { hh, mm } = parts(ts);
  const time = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  return `${fmtDate(ts, bn)}, ${digits(time, bn)}`;
}

export function monthLabel(index: number, bn: boolean) {
  return (bn ? MONTHS_BN : MONTHS_EN)[index];
}

function toMinutes(ts: string) {
  const { y, m, d, hh, mm } = parts(ts);
  return Date.UTC(y, m - 1, d, hh, mm) / 60000;
}

/** Whole days from `from` to `to` (can be negative). */
export function daysBetween(from: string, to: string) {
  return Math.round((toMinutes(to) - toMinutes(from)) / 1440);
}

export function addDays(ts: string, days: number) {
  const { y, m, d } = parts(ts);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`;
}

/** "3 h", "2 days" style wait time from a timestamp to DEMO_TODAY. */
export function waited(ts: string, bn: boolean) {
  // sample cases are measured from the frozen demo day, cases sent since then from the real clock
  const now = new Date();
  const ref =
    toMinutes(ts) <= toMinutes(DEMO_TODAY)
      ? toMinutes(DEMO_TODAY)
      : Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes()) / 60000;
  const mins = Math.max(0, ref - toMinutes(ts));
  if (mins < 60) return bn ? `${digits(Math.round(mins), true)} মিনিট` : `${Math.round(mins)} min`;
  const hrs = mins / 60;
  if (hrs < 24) return bn ? `${digits(Math.round(hrs), true)} ঘণ্টা` : `${Math.round(hrs)} h`;
  const days = Math.round(hrs / 24);
  return bn ? `${digits(days, true)} দিন` : `${days} ${days === 1 ? "day" : "days"}`;
}

/* ---------- vocabulary ---------- */

export const CLASS_TEXT: Record<LesionClassCode, { en: string; bn: string }> = {
  mel: { en: "Melanoma", bn: "মেলানোমা" },
  bcc: { en: "Basal cell carcinoma", bn: "বেসাল সেল কার্সিনোমা" },
  akiec: { en: "Actinic keratosis", bn: "অ্যাকটিনিক কেরাটোসিস" },
  nv: { en: "Common mole (nevus)", bn: "সাধারণ তিল (নেভাস)" },
  bkl: { en: "Benign keratosis", bn: "নিরীহ কেরাটোসিস" },
  df: { en: "Dermatofibroma", bn: "ডার্মাটোফাইব্রোমা" },
  vasc: { en: "Vascular lesion", bn: "রক্তনালীর দাগ" },
};

export const LOCATION_TEXT: Record<string, string> = {
  "Upper Left Back": "পিঠের বাম ওপরের দিক",
  "Right Cheek": "ডান গাল",
  "Left Forearm": "বাম হাতের নিচের অংশ",
  "Right Shoulder": "ডান কাঁধ",
  Forehead: "কপাল",
  "Lower Leg": "পায়ের নিচের অংশ",
  "Chest / Torso": "বুক / পেট",
  "Scalp / Neck": "মাথার ত্বক / ঘাড়",
};

export function useVocab() {
  const { bn, tx } = useTx();
  return {
    bn,
    tx,
    cls: (code: LesionClassCode) => CLASS_TEXT[code][bn ? "bn" : "en"],
    /** The AI's top match, or a plain statement that no AI looked at the photo. */
    read: (c: LesionCase) => (c.notAnalysed ? tx("Not analysed by AI", "AI বিশ্লেষণ করেনি") : CLASS_TEXT[c.primaryClass][bn ? "bn" : "en"]),
    loc: (place: string) => (bn ? (LOCATION_TEXT[place] ?? place) : place),
    n: (value: number, fd = 0) => num(value, bn, fd),
    d: (value: string | number) => digits(value, bn),
    date: (ts: string, withYear = false) => fmtDate(ts, bn, withYear),
    dateTime: (ts: string) => fmtDateTime(ts, bn),
    waited: (ts: string) => waited(ts, bn),
  };
}

/* ---------- tones ---------- */

export type Tone = "red" | "orange" | "amber" | "green" | "blue" | "slate";

export const TONE: Record<Tone, { text: string; soft: string; dot: string; bar: string }> = {
  red: {
    text: "text-[#b91c1c] dark:text-[#fca5a5]",
    soft: "bg-[#dc2626]/10 dark:bg-[#ef4444]/15",
    dot: "bg-[#dc2626] dark:bg-[#f87171]",
    bar: "bg-[#dc2626] dark:bg-[#f87171]",
  },
  orange: {
    text: "text-[#c2410c] dark:text-[#fdba74]",
    soft: "bg-[#ea580c]/10 dark:bg-[#f97316]/15",
    dot: "bg-[#ea580c] dark:bg-[#fb923c]",
    bar: "bg-[#ea580c] dark:bg-[#fb923c]",
  },
  amber: {
    text: "text-[#a16207] dark:text-[#fcd34d]",
    soft: "bg-[#d97706]/10 dark:bg-[#f59e0b]/15",
    dot: "bg-[#d97706] dark:bg-[#fbbf24]",
    bar: "bg-[#d97706] dark:bg-[#fbbf24]",
  },
  green: {
    text: "text-[#15803d] dark:text-[#86efac]",
    soft: "bg-[#16a34a]/10 dark:bg-[#22c55e]/15",
    dot: "bg-[#16a34a] dark:bg-[#4ade80]",
    bar: "bg-[#16a34a] dark:bg-[#4ade80]",
  },
  blue: {
    text: "text-[var(--primary)]",
    soft: "bg-[var(--primary-tint)]",
    dot: "bg-[var(--primary)]",
    bar: "bg-[var(--primary)]",
  },
  slate: {
    text: "text-[var(--ink-2)]",
    soft: "bg-[var(--surface-subtle)]",
    dot: "bg-[var(--muted)]",
    bar: "bg-[var(--muted)]",
  },
};

export const RISK_TONE: Record<RiskLevel, Tone> = {
  critical: "red",
  high: "orange",
  moderate: "amber",
  low: "green",
};

/** Clinical wording, used by doctors and admins. */
export const RISK_TEXT: Record<RiskLevel, { en: string; bn: string }> = {
  critical: { en: "Critical", bn: "জরুরি" },
  high: { en: "High", bn: "উচ্চ" },
  moderate: { en: "Moderate", bn: "মাঝারি" },
  low: { en: "Low", bn: "কম" },
};

export const STATUS_TEXT: Record<CaseStatus, { en: string; bn: string; tone: Tone }> = {
  pending_ai: { en: "Analysing", bn: "বিশ্লেষণ চলছে", tone: "slate" },
  awaiting_review: { en: "Awaiting review", bn: "রিভিউ বাকি", tone: "blue" },
  reviewed: { en: "Signed off", bn: "সাইন-অফ হয়েছে", tone: "green" },
  follow_up_required: { en: "Follow-up needed", bn: "ফলো-আপ দরকার", tone: "amber" },
};

/** Plain-language advice for the patient, from the case as it stands now. */
export function patientAdvice(c: LesionCase): { tone: Tone; en: string; bn: string; level: "monitor" | "check_soon" | "see_doctor" } {
  if (c.status === "follow_up_required") return { tone: "amber", en: "Book a clinic visit", bn: "ক্লিনিকে দেখা করুন", level: "check_soon" };
  // once a doctor has chosen routine care, that outranks the earlier risk level
  if (c.status === "reviewed") return { tone: "green", en: "Keep watching at home", bn: "বাড়িতে নজর রাখুন", level: "monitor" };
  if (c.riskLevel === "critical" || c.riskLevel === "high")
    return { tone: RISK_TONE[c.riskLevel], en: "See a dermatologist soon", bn: "শিগগির চর্মরোগ বিশেষজ্ঞ দেখান", level: "see_doctor" };
  if (c.riskLevel === "moderate")
    return { tone: "amber", en: "Check within a few weeks", bn: "কয়েক সপ্তাহের মধ্যে দেখান", level: "check_soon" };
  return { tone: "green", en: "Keep watching at home", bn: "বাড়িতে নজর রাখুন", level: "monitor" };
}

export const PATIENT_STATUS: Record<CaseStatus, { en: string; bn: string; tone: Tone }> = {
  pending_ai: { en: "Analysing", bn: "বিশ্লেষণ চলছে", tone: "slate" },
  awaiting_review: { en: "With your doctor", bn: "ডাক্তার দেখছেন", tone: "blue" },
  reviewed: { en: "Doctor reviewed", bn: "ডাক্তার দেখেছেন", tone: "green" },
  follow_up_required: { en: "Clinic visit advised", bn: "ক্লিনিকে যেতে বলা হয়েছে", tone: "amber" },
};

/** Words in a clinician's diagnosis that mean the AI's top match was right. */
const AGREEMENT_KEYS: Record<LesionClassCode, string[]> = {
  mel: ["melanoma"],
  bcc: ["basal"],
  akiec: ["actinic"],
  nv: ["nev", "mole"],
  bkl: ["seborrheic", "benign kerat", "lentig"],
  df: ["dermatofibroma"],
  vasc: ["vascular", "angioma"],
};

/** Whether a written diagnosis names the given lesion class. */
export function diagnosisMatches(diagnosis: string, code: LesionClassCode) {
  const dx = diagnosis.toLowerCase();
  return AGREEMENT_KEYS[code].some((k) => dx.includes(k));
}

export function aiAgreed(c: LesionCase): boolean | null {
  if (c.notAnalysed) return null;
  // the doctor's explicit verdict wins; the text match only covers older reviews without one
  if (c.aiFeedback) return c.aiFeedback === "uncertain" ? null : c.aiFeedback === "agree";
  if (!c.doctorDiagnosis) return null;
  return diagnosisMatches(c.doctorDiagnosis, c.primaryClass);
}

/** Which ABCDE findings are a warning sign; null means nobody assessed that sign. */
export function abcdeFlags(c: LesionCase) {
  const a = c.abcde;
  return {
    A: a.asymmetry === "Not assessed" ? null : a.asymmetry !== "Symmetric",
    B: a.border === "Not assessed" ? null : a.border !== "Regular",
    C: a.color === "Not assessed" ? null : a.color !== "Uniform Tan/Brown",
    D: a.diameterMm > 6,
    E: a.evolving,
  };
}

/* ---------- primitives ---------- */

export function Pill({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  const t = TONE[tone];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold leading-none",
        t.soft,
        t.text,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />
      {children}
    </span>
  );
}

export function RiskPill({ risk }: { risk: RiskLevel }) {
  const { bn } = useTx();
  return <Pill tone={RISK_TONE[risk]}>{RISK_TEXT[risk][bn ? "bn" : "en"]}</Pill>;
}

export function StatusPill({ status, patient = false }: { status: CaseStatus; patient?: boolean }) {
  const { bn } = useTx();
  const s = (patient ? PATIENT_STATUS : STATUS_TEXT)[status];
  return <Pill tone={s.tone}>{s[bn ? "bn" : "en"]}</Pill>;
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
  id,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}) {
  const headingId = React.useId();
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn("flex min-w-0 flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)]", className)}
    >
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-5 sm:px-6">
          <div className="min-w-0">
            {title && (
              <h2 id={headingId} className="text-[15px] font-semibold leading-snug text-[var(--ink)]">
                {title}
              </h2>
            )}
            {description && <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--muted)]">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn("min-w-0 flex-1 px-5 pb-5 pt-4 sm:px-6", bodyClassName)}>{children}</div>
    </section>
  );
}

export interface Stat {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
}

/** A single strip of key numbers separated by hairlines (not a row of cards). */
export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] lg:grid-cols-4">
      {stats.map((s, i) => (
        <div
          key={s.label}
          className={cn(
            "flex min-w-0 flex-col gap-1 px-5 py-4 sm:px-6",
            i % 2 === 1 && "border-l border-[var(--line)]",
            i >= 2 && "border-t border-[var(--line)] lg:border-t-0",
            i === 2 && "lg:border-l",
          )}
        >
          <dt className="flex items-start gap-2 text-[13px] font-medium text-[var(--muted)]">
            {s.icon && (
              <span aria-hidden="true" className={cn("[&>svg]:h-4 [&>svg]:w-4", s.tone ? TONE[s.tone].text : "text-[var(--muted)]")}>
                {s.icon}
              </span>
            )}
            <span className="leading-snug">{s.label}</span>
          </dt>
          <dd className="text-[26px] font-semibold leading-tight tracking-[-0.02em] tabular-nums text-[var(--ink)]">{s.value}</dd>
          {s.hint && <dd className="text-xs leading-snug text-[var(--muted)]">{s.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: React.ReactNode }[];
  label: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[var(--surface-subtle)] p-1", className)}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150",
              focusRing,
              active
                ? "bg-[var(--surface)] text-[var(--ink)] shadow-[0_1px_2px_rgba(15,40,80,0.08)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const btnBase =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55";

export const btn = {
  primary: cn(btnBase, focusRing, "h-10 px-4 bg-[var(--primary-solid)] text-white hover:bg-[var(--primary-hover)]"),
  secondary: cn(
    btnBase,
    focusRing,
    "h-10 px-4 border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]",
  ),
  ghost: cn(btnBase, focusRing, "h-9 px-3 text-[var(--primary)] hover:bg-[var(--primary-tint)]"),
  small: cn(btnBase, focusRing, "h-8 rounded-lg px-3 text-[13px]"),
};

export const fieldClass = cn(
  "w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] transition-[border-color,box-shadow] duration-150",
  "placeholder:text-[var(--muted)]/80 hover:border-[color-mix(in_srgb,var(--primary)_35%,var(--line-strong))]",
  "focus:border-[var(--primary)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--primary-bright)_20%,transparent)] focus:outline-none",
);

export function Initials({ name, className }: { name: string; className?: string }) {
  const initials = name
    .replace(/^Dr\.\s+/i, "")
    .replace(/,\s*MD$/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint)] text-xs font-semibold text-[var(--primary)]",
        className,
      )}
    >
      {initials}
    </span>
  );
}

/** Thin horizontal meter with its value; colour from a tone. */
export function Meter({
  value,
  tone = "blue",
  label,
  valueText,
}: {
  value: number;
  tone?: Tone;
  label: React.ReactNode;
  valueText: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-[13px]">
        <span className="min-w-0 truncate text-[var(--ink-2)]">{label}</span>
        <span className="font-semibold tabular-nums text-[var(--ink)]">{valueText}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
        <div
          className={cn("h-full rounded-full transition-[width] duration-300", TONE[tone].bar)}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

/* ---------- column chart (single series) ---------- */

export function ColumnChart({
  data,
  format,
  label,
  height = 200,
}: {
  data: { label: string; value: number }[];
  format: (v: number) => string;
  label: string;
  height?: number;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  // a "nice" step so the tallest bar fills most of the plot
  const rough = max / 3;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= rough) ?? 10 * mag;
  const top = Math.ceil(max / step) * step;
  const ticks = [top, top / 2, 0];
  const last = data.length - 1;

  return (
    <figure aria-label={label} className="flex gap-3">
      <div
        aria-hidden="true"
        className="flex flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-[var(--muted)]"
        style={{ height }}
      >
        {ticks.map((t) => (
          <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-1/2">
            {format(t)}
          </span>
        ))}
      </div>
      <div className="relative flex-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between"
          style={{ height: height - 24 }}
        >
          {ticks.map((t) => (
            <span key={t} className="h-px w-full bg-[var(--line)]" />
          ))}
        </div>
        <ul className="relative flex items-end gap-[2px] sm:gap-2" style={{ height }}>
          {data.map((d, i) => (
            <li key={d.label} className="group relative flex h-full flex-1 flex-col justify-end">
              <span
                tabIndex={0}
                aria-label={`${d.label}: ${format(d.value)}`}
                className={cn(
                  "relative mx-auto block w-full max-w-10 rounded-t-[4px] outline-none transition-colors duration-150",
                  i === last ? "bg-[var(--primary-solid)]" : "bg-[color-mix(in_srgb,var(--primary)_38%,var(--surface))]",
                  "group-hover:bg-[var(--primary-hover)] focus-visible:bg-[var(--primary-hover)]",
                )}
                style={{ height: `calc((100% - 24px) * ${d.value / top})` }}
              >
                <span
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[var(--ink)] px-2.5 py-1.5 text-xs font-semibold text-[var(--surface)] opacity-0 shadow-[0_4px_12px_rgba(15,40,80,0.18)] transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  {d.label} · {format(d.value)}
                </span>
              </span>
              <span className="mt-2 block h-4 text-center text-[11px] font-medium text-[var(--muted)]">{d.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

/* ---------- clinical findings ---------- */

export const FINDING_TEXT: Record<string, string> = {
  "Not assessed": "যাচাই হয়নি",
  Symmetric: "প্রতিসম",
  "Slightly Asymmetric": "সামান্য অসম",
  Asymmetric: "অসম",
  Regular: "নিয়মিত",
  "Slightly Irregular": "সামান্য অনিয়মিত",
  "Irregular / Notched": "অনিয়মিত / খাঁজকাটা",
  "Uniform Tan/Brown": "সমান বাদামি",
  "Two-Tone": "দুই রঙা",
  "Multicolored / Dark": "বহু রঙা / গাঢ়",
};

export const SYMPTOM_TEXT: Record<string, string> = {
  "Evolving shape": "আকার বদলাচ্ছে",
  "Darkening center": "মাঝখান গাঢ় হচ্ছে",
  "Pearly border": "মুক্তার মতো কিনারা",
  "Occasional crusting": "মাঝে মাঝে মামড়ি",
  "No symptoms": "কোনো উপসর্গ নেই",
  "Rough scaly patch": "খসখসে আঁশযুক্ত দাগ",
  "Sun-exposed area": "রোদে থাকা জায়গা",
  "Slightly raised": "সামান্য উঁচু",
  "Color change": "রং বদলাচ্ছে",
  Itching: "চুলকানি",
  "Bleeding / oozing": "রক্ত / রস পড়ছে",
  "Scaly surface": "খসখসে ত্বক",
};
