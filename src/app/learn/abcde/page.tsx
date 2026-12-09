"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Info, Lightbulb, RotateCcw, X } from "lucide-react";
import { useLocale } from "next-intl";
import type { AppLocale } from "@/config/app";
import { LesionPreview } from "@/components/LesionPreview";
import { LEVEL_STYLE, LevelScale, ResultDialog, SIGNS, assess, reasonText } from "@/components/home/SafetyCheck";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { cn } from "@/lib/utils";
import type { LesionClassCode } from "@/types/lesion";

type L = { en: string; bn: string };
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const DETAIL: Record<string, { tip: L; normal: L; concern: L; normalClass: LesionClassCode; concernClass: LesionClassCode }> = {
  A: {
    tip: { en: "Imagine folding the spot in half. Typical moles match on both sides.", bn: "দাগটি মাঝখান থেকে ভাঁজ করছেন ভাবুন। সাধারণ তিলের দুই পাশ মিলে যায়।" },
    normal: { en: "Both halves match", bn: "দুই অর্ধেক একই রকম" },
    concern: { en: "One half spreads unevenly", bn: "এক পাশ অসমানভাবে ছড়ানো" },
    normalClass: "nv",
    concernClass: "mel",
  },
  B: {
    tip: { en: "Trace the edge with your eye. It should be smooth, like a drawn circle.", bn: "চোখ দিয়ে কিনারা বরাবর দেখুন। তা আঁকা বৃত্তের মতো মসৃণ হওয়া উচিত।" },
    normal: { en: "Smooth, clear outline", bn: "মসৃণ, স্পষ্ট কিনারা" },
    concern: { en: "Notched or blurred edge", bn: "খাঁজকাটা বা ঝাপসা কিনারা" },
    normalClass: "nv",
    concernClass: "bcc",
  },
  C: {
    tip: { en: "Count the shades. One even brown is typical; patches of black, red or blue are not.", bn: "রং গুনে দেখুন। এক রঙের বাদামি স্বাভাবিক; কালো, লাল বা নীল ছোপ নয়।" },
    normal: { en: "One even shade", bn: "একই রকম এক রং" },
    concern: { en: "Patchy, several shades", bn: "ছোপ ছোপ, একাধিক রং" },
    normalClass: "bkl",
    concernClass: "mel",
  },
  D: {
    tip: { en: "Hold a pencil eraser (about 6 mm) next to it, or measure with a ruler.", bn: "পাশে পেন্সিলের রাবার (প্রায় ৬ মিমি) ধরুন, বা স্কেল দিয়ে মাপুন।" },
    normal: { en: "Smaller than 6 mm", bn: "৬ মিমির চেয়ে ছোট" },
    concern: { en: "6 mm or larger", bn: "৬ মিমি বা তার বড়" },
    normalClass: "df",
    concernClass: "akiec",
  },
  E: {
    tip: { en: "Compare with an older photo. Any change in size, shape or colour counts.", bn: "পুরোনো ছবির সাথে মিলিয়ে দেখুন। আকার, আকৃতি বা রঙের যেকোনো পরিবর্তনই গণ্য।" },
    normal: { en: "Same month to month", bn: "মাসের পর মাস একই" },
    concern: { en: "Growing or changing", bn: "বাড়ছে বা বদলাচ্ছে" },
    normalClass: "nv",
    concernClass: "mel",
  },
};

function YesNoGroup({
  name,
  value,
  onChange,
  red,
  bn,
}: {
  name: string;
  value: boolean | undefined;
  onChange: (v: boolean) => void;
  red?: boolean;
  bn: boolean;
}) {
  const opts = [
    { v: false, label: bn ? "না, দেখছি না" : "No, I don't", icon: X },
    { v: true, label: bn ? "হ্যাঁ, দেখছি" : "Yes, I see this", icon: Check },
  ];
  return (
    <div role="radiogroup" aria-label={name} className="grid grid-cols-2 gap-2">
      {opts.map((o) => {
        const on = value === o.v;
        return (
          <button
            key={String(o.v)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.v)}
            className={cn(
              "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors",
              on
                ? o.v
                  ? red
                    ? "border-[#dc2626] bg-[#dc2626] text-white"
                    : "border-[var(--primary-solid)] bg-[var(--primary-solid)] text-white"
                  : "border-[var(--ink-2)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                : "border-[var(--line-strong)] text-[var(--ink-2)] hover:border-[var(--ink-2)] hover:text-[var(--ink)]"
            )}
          >
            <o.icon className="h-4 w-4" aria-hidden="true" />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export default function AbcdeGuidePage() {
  const locale = useLocale() as AppLocale;
  const bn = locale === "bn";
  const t = (o: L) => o[locale];
  const [answers, setAnswers] = React.useState<Record<string, boolean>>({});
  const [open, setOpen] = React.useState(false);

  const ticked = Object.keys(answers).filter((k) => answers[k]);
  const answered = Object.keys(answers).length;
  const r = assess(ticked);
  const s = LEVEL_STYLE[r.level];
  const LevelIcon = s.icon;
  const set = (id: string, v: boolean) => setAnswers((prev) => ({ ...prev, [id]: v }));

  const abcde = SIGNS.filter((x) => !x.red);
  const red = SIGNS.find((x) => x.red)!;

  const summary = (
    <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-soft)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
        <p className="font-semibold">{bn ? "আপনার ফলাফল" : "Your result"}</p>
        <span className="text-[13px] text-[var(--muted)]">
          {bn ? `${bnNum(answered)}/৬টির উত্তর` : `${answered}/6 answered`}
        </span>
      </div>
      <div className="space-y-4 p-5">
        <div aria-live="polite" className={cn("rounded-xl p-4 ring-1", s.tint, s.ring)}>
          <div className="flex items-start gap-3">
            <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white", s.solid)}>
              <LevelIcon className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <p className={cn("pt-1.5 font-semibold leading-snug", s.ink)}>
              {r.level === "monitor"
                ? bn
                  ? "বাসায় নজর রাখুন"
                  : "Keep an eye on it"
                : r.level === "check_soon"
                  ? bn
                    ? "কয়েক সপ্তাহের মধ্যে দেখান"
                    : "Check within a few weeks"
                  : bn
                    ? "দ্রুত বিশেষজ্ঞ দেখান"
                    : "See a dermatologist soon"}
            </p>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-2)]">{reasonText(r, bn)}</p>
        </div>
        <LevelScale level={r.level} bn={bn} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--primary-solid)] text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
        >
          {bn ? "এখন কী করবেন, দেখুন" : "See what to do next"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        {answered > 0 && (
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {bn ? "সব উত্তর মুছুন" : "Clear all answers"}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <PageShell>
      <PageHero
        back={{ href: "/learn", label: bn ? "শিক্ষা কেন্দ্র" : "Knowledge centre" }}
        eyebrow={bn ? "ইন্টারঅ্যাক্টিভ গাইড" : "Interactive guide"}
        title={bn ? "ABCDE দিয়ে নিজের দাগ যাচাই করুন" : "Check your own spot with ABCDE"}
        lede={
          bn
            ? "চিকিৎসকেরা তিল দেখতে যে পাঁচটি লক্ষণ ব্যবহার করেন। প্রতিটি পড়ুন, ছবির সাথে মিলিয়ে দেখুন, আর “হ্যাঁ” বা “না” বলুন — শেষে আপনার জন্য পরামর্শ পাবেন।"
            : "The five signs doctors use to look at a mole. Read each one, compare it with the pictures, and answer yes or no — you'll get advice at the end."
        }
      >
        <nav aria-label={bn ? "লক্ষণগুলোতে যান" : "Jump to a sign"} className="enter mt-8 flex flex-wrap justify-center gap-2 [animation-delay:180ms]">
          {abcde.map((x) => (
            <a
              key={x.id}
              href={`#sign-${x.id}`}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
                answers[x.id] ? "border-[var(--primary-solid)] bg-[var(--primary-tint)] text-[var(--primary)]" : "border-[var(--line-strong)] bg-[var(--surface)] hover:border-[var(--ink-2)]"
              )}
            >
              <span className="font-bold">{x.id}</span>
              <span className="text-[var(--ink-2)]">{t(x.name)}</span>
            </a>
          ))}
        </nav>
      </PageHero>

      <section className="pb-20 sm:pb-28">
        <div className="page-wrap grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <ol className="space-y-5 lg:col-span-8">
            {abcde.map((x, i) => {
              const d = DETAIL[x.id];
              return (
                <li key={x.id} id={`sign-${x.id}`} className="scroll-mt-28 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-tint)] text-2xl font-bold text-[var(--primary)]">
                      {x.id}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[13px] text-[var(--muted)]">
                        {bn ? `লক্ষণ ${bnNum(i + 1)}/৫` : `Sign ${i + 1} of 5`}
                      </p>
                      <h2 className="text-2xl font-semibold leading-tight">{t(x.name)}</h2>
                    </div>
                  </div>

                  <p className="mt-5 text-lg font-medium leading-relaxed">{t(x.question)}</p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    {[
                      { good: true, label: bn ? "সাধারণত স্বাভাবিক" : "Usually typical", text: d.normal, cls: d.normalClass, seed: 2 },
                      { good: false, label: bn ? "দেখানো উচিত" : "Worth a check", text: d.concern, cls: d.concernClass, seed: 7 },
                    ].map((c) => (
                      <figure key={c.label} className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg)]">
                        <LesionPreview seed={c.seed} lesionClass={c.cls} className="aspect-[16/10] h-auto w-full rounded-none border-0" />
                        <figcaption className="px-3 py-2.5 text-sm leading-snug">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 font-semibold",
                              c.good ? "text-[#15803d] dark:text-[#4ade80]" : "text-[#b91c1c] dark:text-[#f87171]"
                            )}
                          >
                            {c.good ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
                            {c.label}
                          </span>
                          <span className="block text-[var(--ink-2)]">{t(c.text)}</span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>

                  <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
                    <span>
                      <span className="font-semibold text-[var(--ink)]">{bn ? "কীভাবে দেখবেন: " : "How to check: "}</span>
                      {t(d.tip)}
                    </span>
                  </p>

                  <div className="mt-5 border-t border-[var(--line)] pt-5">
                    <p className="mb-2.5 text-sm font-semibold">{bn ? "আপনার দাগে কি এটি দেখছেন?" : "Do you see this on your spot?"}</p>
                    <YesNoGroup name={t(x.name)} value={answers[x.id]} onChange={(v) => set(x.id, v)} bn={bn} />
                  </div>
                </li>
              );
            })}

            {/* red flag */}
            <li id="sign-R" className="scroll-mt-28 rounded-2xl border border-[#dc2626]/30 bg-[#dc2626]/[0.04] p-5 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#dc2626] text-white">
                  <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[13px] text-[var(--muted)]">{bn ? "শেষ প্রশ্ন" : "Last question"}</p>
                  <h2 className="text-2xl font-semibold leading-tight text-[#b91c1c] dark:text-[#f87171]">{t(red.name)}</h2>
                </div>
              </div>
              <p className="mt-5 text-lg font-medium leading-relaxed">{t(red.question)}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-2)]">
                {bn
                  ? "এর একটিও থাকলে ABCDE-র উত্তর যা-ই হোক, দেরি না করে ডাক্তার দেখান।"
                  : "If any of these is true, see a doctor promptly — whatever your ABCDE answers say."}
              </p>
              <div className="mt-5">
                <YesNoGroup name={t(red.name)} value={answers.R} onChange={(v) => set("R", v)} red bn={bn} />
              </div>
            </li>

            <li className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 text-[15px] leading-relaxed text-[var(--ink-2)] sm:p-6">
              <Info className="mt-1 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              <span>
                <span className="font-semibold text-[var(--ink)]">{bn ? "আরও একটি নিয়ম: " : "One more rule: "}</span>
                {bn
                  ? "যে দাগ আপনার শরীরের বাকি তিলগুলোর থেকে আলাদা দেখায় (“আলাদা হাঁসছানা” লক্ষণ), ABCDE না মিললেও সেটি ডাক্তারকে দেখান। এই গাইড শিক্ষামূলক — রোগ নির্ণয় নয়।"
                  : "A spot that looks different from all your other moles (the “ugly duckling” sign) is worth showing a doctor even if ABCDE looks fine. This guide is educational — not a diagnosis."}
              </span>
            </li>
          </ol>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
            {summary}
            <Link
              href="/scan"
              className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 transition-colors hover:border-[color-mix(in_srgb,var(--primary)_35%,var(--line))]"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{bn ? "ছবি দিয়ে যাচাই করতে চান?" : "Want a photo check too?"}</span>
                <span className="block text-[13px] text-[var(--muted)]">{bn ? "এআই স্ক্যান — ফ্রি, প্রায় ২ মিনিট" : "AI scan — free, about 2 minutes"}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>

      <ResultDialog open={open} onClose={() => setOpen(false)} ticked={ticked} />
    </PageShell>
  );
}
