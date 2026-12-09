"use client";

import * as React from "react";
import { Check, Eye, EyeOff, Loader2, type LucideIcon } from "lucide-react";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

/** Pick the Bangla or English string for the current locale. */
export function useTx() {
  const bn = useLocale() === "bn";
  return { bn, tx: (en: string, bnText: string) => (bn ? bnText : en) };
}

const inputBase =
  "peer h-12 w-full rounded-2xl border bg-[var(--surface)] text-[15px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 transition-[border-color,box-shadow] duration-200 focus-visible:outline-none";
const inputState = (error?: string) =>
  error
    ? "border-[#ef4444] shadow-[0_0_0_4px_rgba(239,68,68,0.12)]"
    : "border-[var(--line-strong)] hover:border-[color-mix(in_srgb,var(--primary)_35%,var(--line-strong))] focus:border-[var(--primary)] focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--primary-bright)_18%,transparent)]";

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: React.ReactNode;
  prefix?: string;
  trailing?: React.ReactNode;
};

export function TextField({ label, icon: Icon, error, hint, prefix, trailing, id, className, ...rest }: FieldProps) {
  const autoId = React.useId();
  const inputId = id ?? autoId;
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--ink-2)]">
          {label}
        </label>
        {hint}
      </div>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
        )}
        {prefix && (
          <span className="pointer-events-none absolute left-11 top-1/2 -translate-y-1/2 border-r border-[var(--line-strong)] pr-2.5 text-[15px] font-medium text-[var(--ink-2)]">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-err` : undefined}
          className={cn(inputBase, inputState(error), Icon ? "pl-11" : "pl-4", prefix && "pl-[5.6rem]", trailing ? "pr-12" : "pr-4")}
          {...rest}
        />
        {trailing && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {error && (
        <p id={`${inputId}-err`} className="text-[13px] font-medium text-[#dc2626]">
          {error}
        </p>
      )}
    </div>
  );
}

export function PasswordField(props: Omit<FieldProps, "type" | "trailing">) {
  const { tx } = useTx();
  const [show, setShow] = React.useState(false);
  return (
    <TextField
      {...props}
      type={show ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? tx("Hide password", "পাসওয়ার্ড লুকান") : tx("Show password", "পাসওয়ার্ড দেখুন")}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
        >
          {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
        </button>
      }
    />
  );
}

/** The three rules every new password must meet. */
export function passwordChecks(pw: string) {
  return [
    { ok: pw.length >= 8, en: "8+ characters", bn: "৮+ অক্ষর" },
    { ok: /[A-Z]/.test(pw) && /[a-z]/.test(pw), en: "Upper & lower case", bn: "বড় ও ছোট হাতের অক্ষর" },
    { ok: /\d/.test(pw) || /[^A-Za-z0-9]/.test(pw), en: "A number or symbol", bn: "সংখ্যা বা চিহ্ন" },
  ];
}

export function PasswordStrength({ value }: { value: string }) {
  const { bn, tx } = useTx();
  const checks = passwordChecks(value);
  const score = checks.filter((c) => c.ok).length;
  const tone = ["var(--line-strong)", "#ef4444", "#f59e0b", "#16a34a"][score];
  const label = [tx("Too short", "খুব ছোট"), tx("Weak", "দুর্বল"), tx("Fair", "মোটামুটি"), tx("Strong", "শক্তিশালী")][score];
  return (
    <div className="space-y-2.5" aria-live="polite">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full transition-colors duration-300"
            style={{ background: i < score ? tone : "var(--surface-subtle)" }}
          />
        ))}
        <span className="ml-2 w-20 text-right text-xs font-semibold" style={{ color: score ? tone : "var(--muted)" }}>
          {value ? label : ""}
        </span>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {checks.map((c) => (
          <li key={c.en} className={cn("inline-flex items-center gap-1.5 text-xs transition-colors", c.ok ? "text-[#0f8a5f]" : "text-[var(--muted)]")}>
            <span
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded-full border transition-colors",
                c.ok ? "border-[#16a34a] bg-[#16a34a] text-white" : "border-[var(--line-strong)]"
              )}
            >
              {c.ok && <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />}
            </span>
            {bn ? c.bn : c.en}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Six single-digit boxes: auto-advance, backspace back, paste fills all. */
export function OtpInput({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: boolean }) {
  const { tx } = useTx();
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  const setAt = (i: number, d: string) => {
    const next = digits.slice();
    next[i] = d;
    onChange(next.join("").slice(0, 6));
  };

  return (
    <div className="flex justify-between gap-2 sm:gap-3" role="group" aria-label={tx("Verification code", "যাচাই কোড")}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={tx(`Digit ${i + 1}`, `ঘর ${i + 1}`)}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(-1);
            setAt(i, v);
            if (v && i < 5) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (!text) return;
            e.preventDefault();
            onChange(text);
            refs.current[Math.min(text.length, 5)]?.focus();
          }}
          className={cn(
            "aspect-[4/5] w-full min-w-0 rounded-2xl border bg-[var(--surface)] text-center font-heading text-2xl font-semibold text-[var(--ink)] transition-[border-color,box-shadow,transform] duration-200 focus-visible:outline-none sm:text-[1.7rem]",
            d && "!border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary-tint)_55%,var(--surface))]",
            error
              ? "border-[#ef4444] shadow-[0_0_0_4px_rgba(239,68,68,0.12)]"
              : "border-[var(--line-strong)] focus:-translate-y-0.5 focus:border-[var(--primary)] focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--primary-bright)_18%,transparent)]"
          )}
        />
      ))}
    </div>
  );
}

export function SubmitButton({ loading, children, className }: { loading?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={cn(
        "relative inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(180deg,var(--primary-bright),var(--primary))] text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_var(--glow),inset_0_1px_0_rgba(255,255,255,0.35)] transition-[transform,box-shadow,filter] duration-200 hover:-translate-y-px hover:brightness-105 active:translate-y-0 active:scale-[0.99] disabled:cursor-wait disabled:opacity-80",
        className
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function GoogleButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] text-[15px] font-semibold text-[var(--ink)] transition-[border-color,background-color,transform] duration-200 hover:-translate-y-px hover:border-[var(--ink)]/25 hover:bg-[var(--surface-subtle)]"
    >
      <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      {label}
    </button>
  );
}

export function OrDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
      <span className="h-px flex-1 bg-[var(--line)]" />
      {label}
      <span className="h-px flex-1 bg-[var(--line)]" />
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon: LucideIcon }[];
}) {
  return (
    <div role="tablist" className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--surface-subtle)] p-1 ring-1 ring-[var(--line)]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-200",
              on
                ? "bg-[var(--surface)] text-[var(--ink)] shadow-[0_1px_2px_rgba(16,24,40,0.06),0_4px_12px_-4px_rgba(11,58,143,0.18)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            )}
          >
            <o.icon className={cn("h-4 w-4", on && "text-[var(--primary)]")} aria-hidden="true" />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="group flex cursor-pointer items-start gap-3 text-sm leading-snug text-[var(--ink-2)]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-[color-mix(in_srgb,var(--primary-bright)_25%,transparent)]",
          checked ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-[var(--line-strong)] bg-[var(--surface)] group-hover:border-[var(--primary)]"
        )}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span>{children}</span>
    </label>
  );
}

/** Contact passed between steps in sessionStorage, never in the URL. */
export const AUTH_CONTACT_KEY = "dermascan.auth.contact";
export function rememberContact(contact: string) {
  try {
    sessionStorage.setItem(AUTH_CONTACT_KEY, contact);
  } catch {}
}
export function readContact() {
  try {
    return sessionStorage.getItem(AUTH_CONTACT_KEY) ?? "";
  } catch {
    return "";
  }
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
/** Bangladeshi mobile: 01XXXXXXXXX (11 digits), typed without +880. */
export const isBdPhone = (v: string) => /^01[3-9]\d{8}$/.test(v.replace(/\D/g, "").replace(/^880/, "0").replace(/^(?=1)/, "0"));
