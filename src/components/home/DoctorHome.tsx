"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FileCheck2, History, Inbox, ListChecks, NotebookPen, ShieldAlert, Sparkles, Stethoscope, ZoomIn } from "lucide-react";
import { LesionPreview } from "@/components/LesionPreview";
import { Meter, RISK_TONE, RiskPill, abcdeFlags, focusRing, useVocab } from "@/components/dashboards/kit";
import { Highlight, PillBadge, SectionHeading } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import { MODEL_CONFIG } from "@/config/model";
import { INITIAL_LESION_CASES, LESION_CLASS_INFO } from "@/mocks/mock-data";
import { cn } from "@/lib/utils";

type L = { en: string; bn: string };
type Item = { icon: React.ComponentType<{ className?: string }>; title: L; desc: L };

/** Same sample cases the doctor desk shows, most urgent first. */
const PREVIEW_CASES = ["CASE-2041", "CASE-2040", "CASE-2035"].flatMap((id) => INITIAL_LESION_CASES.filter((c) => c.id === id));

const STEPS: Item[] = [
  {
    icon: Inbox,
    title: { en: "Open the most urgent case", bn: "সবচেয়ে জরুরি কেস খুলুন" },
    desc: { en: "Waiting cases are sorted by risk, then by how long the patient has waited.", bn: "অপেক্ষমাণ কেস ঝুঁকি অনুযায়ী, তারপর অপেক্ষার সময় অনুযায়ী সাজানো থাকে।" },
  },
  {
    icon: ZoomIn,
    title: { en: "Examine the lesion", bn: "দাগটি পরীক্ষা করুন" },
    desc: { en: "Zoom into the photo and check the ABCDE findings and reported symptoms.", bn: "ছবি জুম করে দেখুন, সাথে ABCDE লক্ষণ ও রোগীর জানানো উপসর্গ।" },
  },
  {
    icon: ListChecks,
    title: { en: "Judge the AI's suggestion", bn: "AI-এর মত যাচাই করুন" },
    desc: { en: "Mark agree, disagree or uncertain. Then choose the diagnosis yourself.", bn: "একমত, একমত নই বা নিশ্চিত নই বেছে নিন। তারপর রোগ নির্ণয় নিজেই করুন।" },
  },
  {
    icon: FileCheck2,
    title: { en: "Sign off with a note", bn: "নোট লিখে সাইন-অফ করুন" },
    desc: { en: "Choose routine care or a clinic visit, and tell the patient what to do next.", bn: "নিয়মিত যত্ন বা ক্লিনিক ভিজিট বেছে নিন এবং রোগীকে পরের করণীয় জানান।" },
  },
];

const TOOLS: Item[] = [
  {
    icon: History,
    title: { en: "Patient history", bn: "রোগীর ইতিহাস" },
    desc: { en: "Earlier scans, diagnoses and notes sit inside the case, including those from other doctors.", bn: "আগের স্ক্যান, রোগ নির্ণয় ও নোট কেসের ভেতরেই থাকে, অন্য ডাক্তারেরগুলোও।" },
  },
  {
    icon: ShieldAlert,
    title: { en: "Melanoma escalation", bn: "মেলানোমা সতর্কতা" },
    desc: { en: "A case is flagged when melanoma likelihood passes the set threshold.", bn: "মেলানোমার সম্ভাবনা নির্ধারিত সীমা পেরোলে কেসটি চিহ্নিত হয়।" },
  },
  {
    icon: NotebookPen,
    title: { en: "Note templates", bn: "নোট টেমপ্লেট" },
    desc: { en: "Start from urgent biopsy, clinic visit or benign, then edit in your own words.", bn: "জরুরি বায়োপসি, ক্লিনিক ভিজিট বা নিরীহ থেকে শুরু করে নিজের মতো লিখুন।" },
  },
];

const JOIN: L[] = [
  { en: "Create a dermatologist account", bn: "চর্মরোগ বিশেষজ্ঞ হিসেবে অ্যাকাউন্ট খুলুন" },
  { en: "An admin checks your medical licence", bn: "অ্যাডমিন আপনার মেডিকেল লাইসেন্স যাচাই করেন" },
  { en: "Patient cases open in your queue", bn: "আপনার কিউতে রোগীর কেস আসা শুরু হয়" },
];

const FAQ: { q: L; a: L }[] = [
  {
    q: { en: "Does the AI make the diagnosis?", bn: "রোগ নির্ণয় কি AI করে?" },
    a: { en: "No. It suggests possible matches and helps order the queue. The diagnosis field starts empty, and you fill it in.", bn: "না। AI সম্ভাব্য মিল দেখায় এবং কিউ সাজাতে সাহায্য করে। রোগ নির্ণয়ের ঘর খালি থাকে, আপনি নিজে পূরণ করেন।" },
  },
  {
    q: { en: "What if I disagree with the AI?", bn: "AI-এর সঙ্গে একমত না হলে?" },
    a: { en: "Mark “Disagree” and sign off with your own diagnosis. It is recorded as revised, and your agreement rate shows on your desk.", bn: "“একমত নই” বেছে নিজের রোগ নির্ণয় দিয়ে সাইন-অফ করুন। এটি সংশোধিত হিসেবে থাকে, আর মিলের হার আপনার ডেস্কে দেখা যায়।" },
  },
  {
    q: { en: "What does the patient see?", bn: "রোগী কী দেখেন?" },
    a: { en: "The note you write and the outcome you choose. Nothing is written for you if you leave the note empty.", bn: "আপনার লেখা নোট ও আপনার দেওয়া সিদ্ধান্ত। নোট খালি রাখলে আপনার হয়ে কিছু লেখা হয় না।" },
  },
  {
    q: { en: "Can this replace seeing the patient?", bn: "এটি কি রোগীকে সরাসরি দেখার বিকল্প?" },
    a: { en: "No. A photo can't replace examination, dermoscopy or biopsy. Choose the clinic outcome whenever a photo isn't enough.", bn: "না। ছবি কখনো সরাসরি পরীক্ষা, ডার্মোস্কোপি বা বায়োপসির বিকল্প নয়। ছবি যথেষ্ট না হলে ক্লিনিক ভিজিট বেছে নিন।" },
  },
];

const card = "rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-soft)]";

function DeskPreview() {
  const v = useVocab();
  const { tx } = v;
  const [id, setId] = React.useState(PREVIEW_CASES[0].id);
  const c = PREVIEW_CASES.find((x) => x.id === id) ?? PREVIEW_CASES[0];
  const flags = abcdeFlags(c);

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] text-left shadow-[var(--shadow-lift)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
        <p className="text-sm font-semibold">{tx("Review queue", "রিভিউ কিউ")}</p>
        <p className="text-xs text-[var(--muted)]">{tx("Sample cases", "নমুনা কেস")}</p>
      </div>
      <ul className="space-y-1 p-2">
        {PREVIEW_CASES.map((x) => (
          <li key={x.id}>
            <button
              type="button"
              aria-pressed={x.id === c.id}
              onClick={() => setId(x.id)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors",
                focusRing,
                x.id === c.id ? "bg-[var(--primary-tint)]" : "hover:bg-[var(--surface-subtle)]",
              )}
            >
              <LesionPreview imageUrl={x.imageUrl} seed={x.lesionVisualSeed} lesionClass={x.primaryClass} className="h-10 w-10 shrink-0 rounded-lg border-0" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{v.loc(x.bodyLocation)}</span>
                <span className="block truncate text-xs text-[var(--muted)]">
                  {tx(`${x.patientAge} yrs`, `${v.d(x.patientAge)} বছর`)} · {v.cls(x.primaryClass)}
                </span>
              </span>
              <RiskPill risk={x.riskLevel} />
            </button>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 border-t border-[var(--line)] p-5 sm:grid-cols-[9rem_minmax(0,1fr)]" aria-live="polite">
        <LesionPreview imageUrl={c.imageUrl} seed={c.lesionVisualSeed} lesionClass={c.primaryClass} className="aspect-square h-auto w-full rounded-xl border-0" />
        <div className="min-w-0 space-y-2.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            {tx("AI suggestion", "AI-এর মত")}
          </p>
          {c.differentials.map((d, i) => (
            <Meter
              key={d.code}
              label={v.cls(d.code)}
              value={d.probability}
              valueText={`${v.n(d.probability)}%`}
              tone={i === 0 ? RISK_TONE[LESION_CLASS_INFO[d.code].defaultRisk] : "slate"}
            />
          ))}
        </div>
        <p className="col-span-2 flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]">
          {tx("ABCDE warning signs", "ABCDE সতর্ক লক্ষণ")}
          {(["A", "B", "C", "D", "E"] as const).map((k) => (
            <span
              key={k}
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-md font-bold",
                flags[k] ? "bg-[#d97706]/15 text-[#a16207] dark:text-[#fcd34d]" : "bg-[var(--surface-subtle)]",
              )}
            >
              <span aria-hidden="true">{k}</span>
              <span className="sr-only">{`${k}: ${flags[k] ? tx("warning", "সতর্ক") : tx("normal", "স্বাভাবিক")}`}</span>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

/** Home page, written for dermatologists. The patient guide lives at /for-patients. */
export function DoctorHome() {
  const v = useVocab();
  const { bn, tx } = v;
  const t = (o: L) => (bn ? o.bn : o.en);

  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-glow" />
        <div className="page-wrap relative grid grid-cols-1 items-center gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:py-20">
          <div className="enter space-y-6">
            <PillBadge tag={null}>{tx("For dermatologists", "চর্মরোগ বিশেষজ্ঞদের জন্য")}</PillBadge>
            <h1 className="font-heading text-[clamp(2.3rem,1.2rem+3.6vw,4.1rem)] font-semibold !leading-[1.12] tracking-[-0.04em]">
              <Highlight text={tx("See your most urgent skin cases first", "সবচেয়ে জরুরি ত্বকের কেস আগে দেখুন")} />
            </h1>
            <p className="lede max-w-xl">
              {tx(
                "Each case brings the photo, ABCDE findings, AI suggestion and patient history together. You make the diagnosis.",
                "প্রতিটি কেসে ছবি, ABCDE লক্ষণ, AI-এর মত ও রোগীর ইতিহাস একসাথে থাকে। রোগ নির্ণয় করেন আপনি।",
              )}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/dashboard/doctor" className={buttonVariants({ variant: "primary", size: "lg" })}>
                {tx("Open the doctor desk", "ডাক্তার ডেস্ক খুলুন")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/for-dermatologists" className={buttonVariants({ variant: "outline", size: "lg" })}>
                {tx("How to join", "যেভাবে যোগ দেবেন")}
              </Link>
            </div>
            <p className="text-sm text-[var(--muted)]">
              {tx("The desk is a demo with sample patients.", "ডেস্কটি নমুনা রোগীর তথ্য দিয়ে তৈরি একটি ডেমো।")}{" "}
              <Link href="/for-patients" className="font-semibold text-[var(--primary)] hover:underline">
                {tx("Are you a patient?", "আপনি কি রোগী?")}
              </Link>
            </p>
          </div>
          <div className="enter min-w-0 [animation-delay:120ms]">
            <DeskPreview />
          </div>
        </div>
      </section>

      <section className="section-y border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="page-wrap space-y-10">
          <SectionHeading title={tx("From queue to sign-off in four steps", "কিউ থেকে সাইন-অফ, চার ধাপে")} />
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title.en} className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg)] p-6">
                <div className="flex items-center justify-between">
                  <s.icon className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
                  <span aria-hidden="true" className="text-sm font-semibold text-[var(--muted)]">{v.d(i + 1)}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold leading-snug tracking-tight">{t(s.title)}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">{t(s.desc)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y">
        <div className="page-wrap space-y-10">
          <SectionHeading title={tx("The context you need, inside the case", "দরকারি সব তথ্য, কেসের ভেতরেই")} />
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {TOOLS.map((s) => (
              <li key={s.title.en} className={cn(card, "p-6 sm:p-7")}>
                <s.icon className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
                <h3 className="mt-5 text-lg font-semibold tracking-tight">{t(s.title)}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">{t(s.desc)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-16 sm:pb-24">
        <div className="page-wrap">
          <div className="grid grid-cols-1 gap-10 rounded-[2rem] bg-[var(--band)] p-8 text-[var(--band-ink)] sm:p-12 lg:grid-cols-2 lg:gap-16">
            <div className="space-y-6">
              <h2 className="display-2">{tx("Know where the AI falls short", "AI কোথায় দুর্বল, জেনে নিন")}</h2>
              <p className="text-base leading-relaxed text-[var(--band-muted)] sm:text-lg">
                {tx("Treat its suggestion as one input. These are the limits to keep in mind as you review.", "এর মতকে একটি তথ্য হিসেবে নিন। রিভিউ করার সময় এই সীমাবদ্ধতাগুলো মনে রাখুন।")}
              </p>
              <Link href="/about-ai" className={buttonVariants({ variant: "inverse", size: "lg" })}>
                {tx("Read about the AI", "AI সম্পর্কে পড়ুন")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {MODEL_CONFIG.knownLimitations[bn ? "bn" : "en"].map((item) => (
                <li key={item} className="flex items-start gap-3 py-4 text-[15px] leading-relaxed">
                  <ShieldAlert className="mt-1 h-4 w-4 shrink-0 text-[#ffc4a8]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="page-wrap grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-7">
            <h2 className="display-2">
              <Highlight text={tx("Join as a verified dermatologist", "যাচাইকৃত বিশেষজ্ঞ হিসেবে যোগ দিন")} />
            </h2>
            <ol className="space-y-4">
              {JOIN.map((s, i) => (
                <li key={s.en} className="flex items-center gap-4 font-medium">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint)] text-sm font-semibold text-[var(--primary)]">
                    {v.d(i + 1)}
                  </span>
                  {t(s)}
                </li>
              ))}
            </ol>
            <Link href="/signup?role=doctor" className={buttonVariants({ variant: "primary", size: "lg" })}>
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
              {tx("Create a doctor account", "ডাক্তার অ্যাকাউন্ট খুলুন")}
            </Link>
          </div>
          <div>
            <h2 className="mb-4 text-xl font-semibold tracking-tight">{tx("Questions doctors ask", "ডাক্তারদের সাধারণ প্রশ্ন")}</h2>
            <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {FAQ.map((f, i) => (
                <details key={f.q.en} open={i === 0} className="group py-4">
                  <summary className={cn("cursor-pointer rounded font-semibold", focusRing)}>{t(f.q)}</summary>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">{t(f.a)}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
