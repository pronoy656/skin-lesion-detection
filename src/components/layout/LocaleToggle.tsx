"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";
import { LOCALE_TRANSITION, type AppLocale } from "@/config/app";

const OPTIONS: { value: AppLocale; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "bn", label: "বাং" },
];

/** Read by src/i18n/request.ts on the next server render. */
function persistLocale(next: AppLocale) {
  document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; SameSite=Lax`;
}

export function LocaleToggle({ className }: { className?: string }) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  // Move the pill the moment it is clicked; the server round trip happens behind it.
  const [shown, setShown] = React.useOptimistic(locale);
  const [, startTransition] = React.useTransition();
  const groupRef = React.useRef<HTMLDivElement>(null);
  // Where the clicked toggle sat on screen, so it stays under the pointer once
  // the other language (Bangla runs taller) changes the page height.
  const anchorTop = React.useRef<number | null>(null);

  React.useLayoutEffect(() => {
    const top = anchorTop.current;
    anchorTop.current = null;
    const el = groupRef.current;
    if (top === null || !el) return;
    const drift = el.getBoundingClientRect().top - top;
    if (Math.abs(drift) > 1) window.scrollBy({ top: drift, behavior: "instant" });
  }, [locale]);

  const switchLocale = (next: AppLocale) => {
    if (next === shown) return;
    anchorTop.current = groupRef.current?.getBoundingClientRect().top ?? null;
    persistLocale(next);
    startTransition(() => {
      setShown(next);
      // Tagging the refresh lets the layout crossfade old and new text (and the
      // <html lang> font swap) in one view transition instead of snapping.
      React.addTransitionType(LOCALE_TRANSITION);
      router.refresh();
    });
  };

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Language switcher"
      className={cn(
        "relative inline-flex h-10 items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] p-1",
        className
      )}
    >
      <span
        aria-hidden="true"
        data-locale-indicator=""
        className={cn(
          "pointer-events-none absolute inset-y-1 left-1 w-11 rounded-full bg-[var(--ink)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          shown === "bn" && "translate-x-full"
        )}
      />
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => switchLocale(o.value)}
          aria-pressed={shown === o.value}
          lang={o.value}
          className={cn(
            "relative z-10 h-full w-11 rounded-full text-xs font-semibold transition-colors duration-300 cursor-pointer",
            shown === o.value ? "text-[var(--bg)]" : "text-[var(--muted)] hover:text-[var(--ink)]"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
