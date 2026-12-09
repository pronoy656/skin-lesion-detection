"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Clock, Info, RotateCcw, X } from "lucide-react";
import { useLocale } from "next-intl";
import type { AppLocale } from "@/config/app";
import { cn } from "@/lib/utils";

type L = { en: string; bn: string };

/** The five ABCDE signs plus the red-flag symptom, phrased as yes/no questions. */
export const SIGNS: { id: string; name: L; question: L; red?: boolean }[] = [
  {
    id: "A",
    name: { en: "Asymmetry", bn: "অসামঞ্জস্য" },
    question: { en: "Draw a line through the middle — do the two halves look different?", bn: "মাঝখান দিয়ে রেখা টানলে দুই অর্ধেক কি আলাদা দেখায়?" },
  },
  {
    id: "B",
    name: { en: "Border", bn: "কিনারা" },
    question: { en: "Is the edge ragged, notched or fading into the skin?", bn: "কিনারা কি খাঁজকাটা, এবড়োখেবড়ো বা ত্বকে মিশে ঝাপসা?" },
  },
  {
    id: "C",
    name: { en: "Colour", bn: "রং" },
    question: { en: "Does it have more than one shade — brown, black, red or blue?", bn: "এতে কি একাধিক রং আছে — বাদামি, কালো, লাল বা নীল?" },
  },
  {
    id: "D",
    name: { en: "Diameter", bn: "আকার" },
    question: { en: "Is it 6 mm or wider — about a pencil eraser?", bn: "এটি কি ৬ মিমি বা তার বেশি — পেন্সিলের রাবারের মতো?" },
  },
  {
    id: "E",
    name: { en: "Evolving", bn: "পরিবর্তন" },
    question: { en: "Has it changed in size, shape or colour recently?", bn: "সম্প্রতি কি আকার, আকৃতি বা রং বদলেছে?" },
  },
  {
    id: "R",
    name: { en: "Red flag", bn: "জরুরি লক্ষণ" },
    question: { en: "Is it bleeding, painful or growing fast?", bn: "এটি কি রক্তপাত করছে, ব্যথা করছে বা দ্রুত বাড়ছে?" },
    red: true,
  },
];

export type CheckLevel = "monitor" | "check_soon" | "see_doctor";

export function assess(ticked: string[]): { level: CheckLevel; signs: number; red: boolean } {
  const red = ticked.includes("R");
  const signs = ticked.filter((t) => t !== "R").length;
  const level: CheckLevel = red || signs >= 3 ? "see_doctor" : signs === 2 ? "check_soon" : "monitor";
  return { level, signs, red };
}

export const LEVEL_STYLE: Record<CheckLevel, { icon: typeof Check; solid: string; tint: string; ink: string; ring: string }> = {
  monitor: {
    icon: CheckCircle2,
    solid: "bg-[#16a34a]",
    tint: "bg-[#16a34a]/[0.08] dark:bg-[#16a34a]/15",
    ink: "text-[#15803d] dark:text-[#4ade80]",
    ring: "ring-[#16a34a]/25",
  },
  check_soon: {
    icon: Clock,
    solid: "bg-[#d97706]",
    tint: "bg-[#d97706]/[0.09] dark:bg-[#d97706]/15",
    ink: "text-[#b45309] dark:text-[#fbbf24]",
    ring: "ring-[#d97706]/30",
  },
  see_doctor: {
    icon: AlertTriangle,
    solid: "bg-[#dc2626]",
    tint: "bg-[#dc2626]/[0.08] dark:bg-[#dc2626]/15",
    ink: "text-[#b91c1c] dark:text-[#f87171]",
    ring: "ring-[#dc2626]/30",
  },
};

const LEVEL_COPY: Record<CheckLevel, { title: L; scale: L; actions: L[]; cta: { href: string; label: L } }> = {
  monitor: {
    title: { en: "Keep an eye on it at home", bn: "বাসায় নজর রাখুন" },
    scale: { en: "Watch", bn: "নজর রাখুন" },
    actions: [
      { en: "Take one clear photo now, so you have something to compare against later.", bn: "এখনই একটি স্পষ্ট ছবি তুলে রাখুন, যাতে পরে তুলনা করা যায়।" },
      { en: "Look at it again once a month, and re-scan in 3 months.", bn: "মাসে একবার নিজে দেখুন, আর ৩ মাস পর আবার স্ক্যান করুন।" },
      { en: "If it grows, changes colour or starts to bleed, check sooner.", bn: "বড় হলে, রং বদলালে বা রক্ত পড়লে আগেই পরীক্ষা করুন।" },
    ],
    cta: { href: "/scan", label: { en: "Start a free photo check", bn: "ফ্রি ছবি-পরীক্ষা শুরু করুন" } },
  },
  check_soon: {
    title: { en: "Show it to a dermatologist in the next few weeks", bn: "কয়েক সপ্তাহের মধ্যে বিশেষজ্ঞ দেখান" },
    scale: { en: "Check soon", bn: "শিগগির দেখান" },
    actions: [
      { en: "Run a photo check so you have a report to bring.", bn: "একটি ছবি-পরীক্ষা করে রিপোর্ট তৈরি রাখুন।" },
      { en: "Book a dermatologist within 2–4 weeks, whenever it suits you.", bn: "সুবিধামতো ২–৪ সপ্তাহের মধ্যে চর্মরোগ বিশেষজ্ঞের সময় নিন।" },
      { en: "Until then, avoid scratching, picking or rubbing the spot.", bn: "ততদিন দাগে চুলকানো, খোঁটা বা ঘষা এড়িয়ে চলুন।" },
    ],
    cta: { href: "/dermatologists", label: { en: "Find a dermatologist", bn: "বিশেষজ্ঞ খুঁজুন" } },
  },
  see_doctor: {
    title: { en: "See a dermatologist soon", bn: "দ্রুত চর্মরোগ বিশেষজ্ঞ দেখান" },
    scale: { en: "See soon", bn: "দ্রুত দেখান" },
    actions: [
      { en: "Book an appointment this week — don't wait for it to change further.", bn: "এই সপ্তাহের মধ্যেই অ্যাপয়েন্টমেন্ট নিন — আরও বদলানোর অপেক্ষা করবেন না।" },
      { en: "Share your photo and report with the doctor before the visit.", bn: "দেখা করার আগে ছবি ও রিপোর্ট ডাক্তারের সাথে শেয়ার করুন।" },
      { en: "Don't cut, shave or put creams on the spot yourself.", bn: "নিজে কাটা, চাঁছা বা কোনো ক্রিম লাগানো থেকে বিরত থাকুন।" },
    ],
    cta: { href: "/dermatologists", label: { en: "Find a dermatologist", bn: "বিশেষজ্ঞ খুঁজুন" } },
  },
};

const bnDigits = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

/** One sentence that says why this level came out, in plain words. */
export function reasonText(r: ReturnType<typeof assess>, bn: boolean) {
  if (r.red)
    return bn
      ? "আপনি জরুরি লক্ষণ চিহ্নিত করেছেন। রক্তপাত, ব্যথা বা দ্রুত বৃদ্ধি থাকলে অন্য উত্তর যা-ই হোক, দেরি না করে ডাক্তার দেখানো উচিত।"
      : "You marked a red-flag symptom. Bleeding, pain or fast growth always means seeing a doctor promptly, whatever the other answers say.";
  if (r.signs >= 3)
    return bn
      ? `আপনি ${bnDigits(r.signs)}টি ABCDE লক্ষণ চিহ্নিত করেছেন। ৩ বা তার বেশি লক্ষণ একসাথে থাকলে বিশেষজ্ঞের দ্রুত দেখা দরকার।`
      : `You marked ${r.signs} ABCDE signs. Three or more together is a pattern a specialist should look at soon.`;
  if (r.signs === 2)
    return bn
      ? "আপনি ২টি ABCDE লক্ষণ চিহ্নিত করেছেন। এটি জরুরি নয়, তবে একজন বিশেষজ্ঞের চোখে দেখানো ভালো।"
      : "You marked 2 ABCDE signs. It isn't urgent, but it is worth a professional look.";
  if (r.signs === 1)
    return bn
      ? "আপনি ১টি লক্ষণ চিহ্নিত করেছেন। একটিমাত্র লক্ষণ সাধারণত কম ঝুঁকির — তবে সময়ের সাথে নজর রাখুন।"
      : "You marked 1 sign. A single sign is usually low concern — keep watching it over time.";
  return bn
    ? "এখনো কোনো লক্ষণ টিক দেননি। আপনার দাগে যা দেখছেন তাতে “হ্যাঁ” চাপুন — পরামর্শ সাথে সাথে বদলাবে।"
    : "Nothing ticked yet. Press “Yes” on anything you see on your spot — the advice updates straight away.";
}

/** The three-step scale, with the current step marked. */
export function LevelScale({ level, bn }: { level: CheckLevel; bn: boolean }) {
  const order: CheckLevel[] = ["monitor", "check_soon", "see_doctor"];
  return (
    <ol className="grid grid-cols-3 gap-1.5" aria-label={bn ? "পরামর্শের ধাপ" : "Advice scale"}>
      {order.map((lv) => {
        const on = lv === level;
        const s = LEVEL_STYLE[lv];
        return (
          <li key={lv} aria-current={on ? "step" : undefined} className="min-w-0">
            <span className={cn("block h-1.5 rounded-full transition-colors", on ? s.solid : "bg-[var(--line)]")} />
            <span className={cn("mt-1.5 block truncate text-xs", on ? cn("font-semibold", s.ink) : "text-[var(--muted)]")}>
              {LEVEL_COPY[lv].scale[bn ? "bn" : "en"]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Modal that explains the result: what it means, what to do, how it was decided. */
export function ResultDialog({
  open,
  onClose,
  ticked,
}: {
  open: boolean;
  onClose: () => void;
  ticked: string[];
}) {
  const locale = useLocale() as AppLocale;
  const bn = locale === "bn";
  const ref = React.useRef<HTMLDialogElement>(null);
  const r = assess(ticked);
  const copy = LEVEL_COPY[r.level];
  const s = LEVEL_STYLE[r.level];
  const Icon = s.icon;

  React.useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const marked = SIGNS.filter((x) => ticked.includes(x.id));
  const rules: { when: L; level: CheckLevel }[] = [
    { when: { en: "0–1 sign", bn: "০–১টি লক্ষণ" }, level: "monitor" },
    { when: { en: "2 signs", bn: "২টি লক্ষণ" }, level: "check_soon" },
    { when: { en: "3+ signs, or any red flag", bn: "৩+ লক্ষণ, বা যেকোনো জরুরি লক্ষণ" }, level: "see_doctor" },
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="result-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-0 text-[var(--ink)] shadow-[0_40px_80px_-30px_rgba(8,20,45,0.55)] backdrop:bg-[#06142d]/55 backdrop:backdrop-blur-[2px] open:animate-[dialog-in_200ms_ease-out]"
    >
      <div className="max-h-[calc(100svh-2rem)] overflow-y-auto">
        <div className={cn("flex items-start gap-3.5 px-5 pb-5 pt-5 sm:px-6", s.tint)}>
          <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white", s.solid)}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-[var(--ink-2)]">{bn ? "আপনার উত্তর অনুযায়ী পরামর্শ" : "Based on your answers"}</p>
            <h3 id="result-dialog-title" className={cn("mt-0.5 text-xl font-semibold leading-snug", s.ink)}>
              {copy.title[locale]}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={bn ? "বন্ধ করুন" : "Close"}
            className="-mr-1.5 -mt-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 px-5 py-5 sm:px-6">
          <section>
            <h4 className="text-sm font-semibold">{bn ? "এর মানে কী" : "What this means"}</h4>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink-2)]">{reasonText(r, bn)}</p>
            {marked.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {marked.map((m) => (
                  <li
                    key={m.id}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                      m.red ? "bg-[#dc2626]/10 text-[#b91c1c] dark:text-[#f87171]" : "bg-[var(--primary-tint)] text-[var(--primary)]"
                    )}
                  >
                    {m.red ? <AlertTriangle className="h-3 w-3" aria-hidden="true" /> : <span className="font-bold">{m.id}</span>}
                    {m.name[locale]}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h4 className="text-sm font-semibold">{bn ? "এখন কী করবেন" : "What to do now"}</h4>
            <ol className="mt-2.5 space-y-2.5">
              {copy.actions.map((a, i) => (
                <li key={a.en} className="flex items-start gap-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink)]">
                    {bn ? bnDigits(i + 1) : i + 1}
                  </span>
                  <span>{a[locale]}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h4 className="text-sm font-semibold">{bn ? "পরামর্শ কীভাবে ঠিক হয়" : "How the advice is decided"}</h4>
            <ul className="mt-2.5 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">
              {rules.map((rule) => {
                const rs = LEVEL_STYLE[rule.level];
                const on = rule.level === r.level;
                return (
                  <li key={rule.level} className={cn("flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm", on && "bg-[var(--surface-subtle)]")}>
                    <span className={cn(on ? "font-semibold text-[var(--ink)]" : "text-[var(--muted)]")}>{rule.when[locale]}</span>
                    <span className={cn("inline-flex items-center gap-1.5 font-semibold", rs.ink)}>
                      <span className={cn("h-2 w-2 rounded-full", rs.solid)} />
                      {LEVEL_COPY[rule.level].scale[locale]}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 flex items-start gap-2 text-[13px] leading-relaxed text-[var(--muted)]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {bn
                ? "এটি শিক্ষামূলক নির্দেশনা, রোগ নির্ণয় নয়। সন্দেহ থাকলে সবসময় একজন চর্মরোগ বিশেষজ্ঞ দেখান।"
                : "This is educational guidance, not a diagnosis. When in doubt, always see a dermatologist."}
            </p>
          </section>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[var(--line)] px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--line-strong)] px-5 text-sm font-semibold transition-colors hover:bg-[var(--surface-subtle)]"
          >
            {bn ? "উত্তর বদলান" : "Change answers"}
          </button>
          <Link
            href={copy.cta.href}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--primary-solid)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
          >
            {copy.cta.label[locale]}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </dialog>
  );
}

/** Yes/no pill used on each question row. */
function YesNo({ on, red, bn }: { on: boolean; red?: boolean; bn: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-8 min-w-[4.5rem] shrink-0 items-center justify-center gap-1 rounded-full px-3 text-[13px] font-semibold transition-colors",
        on
          ? cn("text-white", red ? "bg-[#dc2626]" : "bg-[var(--primary-solid)]")
          : "border border-[var(--line-strong)] text-[var(--muted)] group-hover:border-[var(--ink-2)] group-hover:text-[var(--ink)]"
      )}
    >
      {on && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      {on ? (bn ? "হ্যাঁ" : "Yes") : bn ? "না" : "No"}
    </span>
  );
}

/** Home page step 2: a yes/no self-check whose advice updates live and explains itself. */
export function SafetyCheck() {
  const locale = useLocale() as AppLocale;
  const bn = locale === "bn";
  const [ticked, setTicked] = React.useState<string[]>([]);
  const [open, setOpen] = React.useState(false);
  const r = assess(ticked);
  const s = LEVEL_STYLE[r.level];
  const Icon = s.icon;

  const toggle = (id: string) => setTicked((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-lift)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold">{bn ? "নিজে যাচাই করুন" : "Try the self-check"}</p>
          <p className="mt-0.5 text-[13px] text-[var(--muted)]">
            {bn ? "আপনার দাগে যা দেখছেন তাতে “হ্যাঁ” চাপুন" : "Press “Yes” for anything you see on your spot"}
          </p>
        </div>
        {ticked.length > 0 && (
          <button
            type="button"
            onClick={() => setTicked([])}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {bn ? "মুছুন" : "Clear"}
          </button>
        )}
      </div>

      <fieldset>
        <legend className="sr-only">{bn ? "ABCDE লক্ষণ ও জরুরি উপসর্গ" : "ABCDE signs and red-flag symptom"}</legend>
        <ul className="divide-y divide-[var(--line)]">
          {SIGNS.map((q) => {
            const on = ticked.includes(q.id);
            return (
              <li key={q.id}>
                <label
                  className={cn(
                    "group flex cursor-pointer items-center gap-3.5 px-5 py-3.5 transition-colors has-[:focus-visible]:bg-[var(--surface-subtle)]",
                    on ? (q.red ? "bg-[#dc2626]/[0.05]" : "bg-[var(--primary-tint)]/50") : "hover:bg-[var(--surface-subtle)]"
                  )}
                >
                  <input type="checkbox" checked={on} onChange={() => toggle(q.id)} className="peer sr-only" />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                      q.red ? "bg-[#dc2626]/10 text-[#dc2626]" : "bg-[var(--primary-tint)] text-[var(--primary)]"
                    )}
                  >
                    {q.red ? <AlertTriangle className="h-4 w-4" /> : q.id}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-sm font-semibold", q.red && "text-[#b91c1c] dark:text-[#f87171]")}>{q.name[locale]}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-[var(--ink-2)]">{q.question[locale]}</span>
                  </span>
                  <YesNo on={on} red={q.red} bn={bn} />
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {/* live advice */}
      <div className="border-t border-[var(--line)] p-4 sm:p-5">
        <div aria-live="polite" className={cn("rounded-xl p-4 ring-1 transition-colors", s.tint, s.ring)}>
          <div className="flex items-start gap-3">
            <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white", s.solid)}>
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-[var(--ink-2)]">{bn ? "আপনার জন্য পরামর্শ" : "Advice for you"}</p>
              <p className={cn("text-base font-semibold leading-snug", s.ink)}>{LEVEL_COPY[r.level].title[locale]}</p>
            </div>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-2)]">{reasonText(r, bn)}</p>
          <div className="mt-4">
            <LevelScale level={r.level} bn={bn} />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--primary-solid)] text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
        >
          {bn ? "এখন কী করবেন, দেখুন" : "See what to do next"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <ResultDialog open={open} onClose={() => setOpen(false)} ticked={ticked} />
    </div>
  );
}
