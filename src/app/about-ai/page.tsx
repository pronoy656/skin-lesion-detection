import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Cpu,
  Gauge,
  ImageIcon,
  Info,
  ListChecks,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { APP_CONFIG, type AppLocale } from "@/config/app";
import { LESION_CLASSES, MODEL_CONFIG, type LesionClassDefinition } from "@/config/model";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type L = { en: string; bn: string };
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const CAN: L[] = [
  { en: "Compare your photo with 7 common types of skin spot", bn: "আপনার ছবিকে ৭টি সাধারণ ধরনের দাগের সাথে মিলিয়ে দেখা" },
  { en: "Tell you how sure it is, in plain numbers", bn: "সহজ সংখ্যায় জানানো, সে কতটা নিশ্চিত" },
  { en: "Show which part of the photo it looked at", bn: "ছবির কোন অংশ দেখে সিদ্ধান্ত নিয়েছে, তা দেখানো" },
  { en: "Spot a change between two photos of the same mole", bn: "একই তিলের দুটি ছবির মধ্যে পরিবর্তন ধরা" },
];
const CANNOT: L[] = [
  { en: "Diagnose skin cancer — only a doctor can", bn: "ত্বকের ক্যান্সার নির্ণয় করা — শুধু ডাক্তারই পারেন" },
  { en: "Replace a biopsy or an in-person exam", bn: "বায়োপসি বা সরাসরি পরীক্ষার বিকল্প হওয়া" },
  { en: "Read spots on nails, eyes, inside the mouth or under thick hair", bn: "নখ, চোখ, মুখের ভেতর বা ঘন চুলের নিচের দাগ পড়া" },
  { en: "Feel pain, itching or bleeding — so it asks you", bn: "ব্যথা, চুলকানি বা রক্তপাত টের পাওয়া — তাই আপনাকে জিজ্ঞেস করে" },
];

const PIPELINE: { icon: typeof Cpu; title: L; desc: L }[] = [
  {
    icon: ImageIcon,
    title: { en: "Checks the photo", bn: "ছবি যাচাই" },
    desc: { en: "Too dark or blurry? You're asked to retake — no result is guessed.", bn: "বেশি অন্ধকার বা ঝাপসা? আবার তুলতে বলা হয় — কোনো ফল অনুমান করা হয় না।" },
  },
  {
    icon: Cpu,
    title: { en: "Compares the pattern", bn: "ধরন মিলিয়ে দেখা" },
    desc: { en: "Ranks the 3 closest of 7 types, each with how sure it is.", bn: "৭টি ধরনের মধ্যে সবচেয়ে কাছের ৩টি, প্রতিটি কতটা নিশ্চিত তা সহ।" },
  },
  {
    icon: ListChecks,
    title: { en: "Adds your answers", bn: "আপনার উত্তর যোগ" },
    desc: { en: "Your ABCDE answers count, and a red flag always wins.", bn: "আপনার ABCDE উত্তর গোনা হয়, আর জরুরি লক্ষণ সবসময় অগ্রাধিকার পায়।" },
  },
  {
    icon: Gauge,
    title: { en: "Applies the safety line", bn: "নিরাপত্তা সীমা প্রয়োগ" },
    desc: { en: "Below 60% sure, you see “Retake or consult” instead of a type.", bn: "৬০%-এর কম নিশ্চিত হলে ধরনের বদলে “আবার তুলুন বা পরামর্শ নিন” দেখায়।" },
  },
];

const CHANGELOG: { version: string; date: string; notes: L }[] = [
  {
    version: MODEL_CONFIG.version,
    date: MODEL_CONFIG.releaseDate,
    notes: {
      en: "Added the 60% safety line, photo quality checks (blur and brightness), and red-flag override rules.",
      bn: "৬০% নিরাপত্তা সীমা, ছবির মান যাচাই (ঝাপসা ও আলো) এবং জরুরি লক্ষণের অগ্রাধিকার নিয়ম যোগ হয়েছে।",
    },
  },
  {
    version: "v2.3.0",
    date: "2026-07-22",
    notes: {
      en: "Better-calibrated focus heatmap, and every result explained in Bangla and English.",
      bn: "আরও নির্ভুল ফোকাস হিটম্যাপ, আর প্রতিটি ফলাফলের ব্যাখ্যা বাংলা ও ইংরেজিতে।",
    },
  },
  {
    version: "v2.1.0",
    date: "2026-03-10",
    notes: {
      en: "First 7-type model, with before-and-after comparison.",
      bn: "প্রথম ৭-ধরনের মডেল, আগে-পরে তুলনার সুবিধাসহ।",
    },
  },
];

export default async function AboutAiPage() {
  const locale = (await getLocale()) as AppLocale;
  const bn = locale === "bn";
  const t = (o: L) => o[locale];
  const n = (x: number | string) => (bn ? bnNum(x) : String(x));
  const tPages = await getTranslations("pages");
  const tCommon = await getTranslations("common");
  const classes = Object.values(LESION_CLASSES) as LesionClassDefinition[];
  const threshold = Math.round(MODEL_CONFIG.confidenceThreshold * 100);

  const spec = [
    { k: bn ? "মডেল" : "Model", v: MODEL_CONFIG.modelName },
    { k: bn ? "সংস্করণ" : "Version", v: MODEL_CONFIG.version },
    { k: bn ? "প্রকাশ" : "Released", v: n(MODEL_CONFIG.releaseDate) },
    { k: bn ? "নিরাপত্তা সীমা" : "Safety line", v: bn ? `ন্যূনতম ${n(threshold)}% নিশ্চিত` : `At least ${threshold}% sure` },
    { k: bn ? "চেনে" : "Recognises", v: bn ? `${n(MODEL_CONFIG.supportedClassCount)} ধরনের দাগ` : `${MODEL_CONFIG.supportedClassCount} types of spot` },
  ];

  return (
    <PageShell>
      <PageHero
        eyebrow={
          <>
            <Cpu className="h-4 w-4" aria-hidden="true" />
            {tCommon("aboutAi")}
          </>
        }
        title={tPages("aboutAiTitle")}
        lede={tPages("aboutAiSub")}
        actions={
          <>
            <Link href="/scan" className={buttonVariants({ variant: "primary", size: "lg" })}>
              {tPages("tryGuestScan")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/how-it-works" className={buttonVariants({ variant: "outline", size: "lg" })}>
              {tCommon("howItWorks")}
            </Link>
          </>
        }
      />

      {/* can / cannot */}
      <section className="pb-16 sm:pb-24">
        <div className="page-wrap space-y-8">
          <h2 className="display-2 max-w-2xl">{bn ? "এআই কী পারে, আর কী পারে না" : "What the AI can do — and what it can't"}</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { good: true, title: bn ? "যা পারে" : "It can", items: CAN },
              { good: false, title: bn ? "যা পারে না" : "It can't", items: CANNOT },
            ].map((col) => (
              <div key={col.title} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7">
                <h3 className="flex items-center gap-2.5 text-lg font-semibold">
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg text-white",
                      col.good ? "bg-[#16a34a]" : "bg-[#dc2626]"
                    )}
                  >
                    {col.good ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  {col.title}
                </h3>
                <ul className="mt-5 space-y-3.5">
                  {col.items.map((it) => (
                    <li key={it.en} className="flex items-start gap-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                      {col.good ? (
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#16a34a]" aria-hidden="true" />
                      ) : (
                        <X className="mt-1 h-4 w-4 shrink-0 text-[#dc2626]" aria-hidden="true" />
                      )}
                      {t(it)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* how it decides */}
      <section className="section-y border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="page-wrap space-y-10">
          <div className="max-w-2xl space-y-4">
            <h2 className="display-2">{bn ? "প্রতিটি ফলাফলের পেছনে চারটি ধাপ" : "Four steps behind every result"}</h2>
            <p className="lede">
              {bn
                ? "এআই একা সিদ্ধান্ত নেয় না — ছবির মান, আপনার উত্তর আর একটি নিরাপত্তা সীমা একসাথে কাজ করে।"
                : "The AI never decides alone — photo quality, your answers and a safety line all work together."}
            </p>
          </div>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE.map((p, i) => (
              <li key={p.title.en} className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-tint)] text-[var(--primary)]">
                    <p.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-[var(--muted)]">{bn ? `ধাপ ${n(i + 1)}` : `Step ${i + 1}`}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{t(p.title)}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink-2)]">{t(p.desc)}</p>
              </li>
            ))}
          </ol>
          <p className="flex items-start gap-2.5 rounded-xl bg-[var(--primary-tint)] px-4 py-3.5 text-[15px] leading-relaxed text-[var(--ink-2)]">
            <RefreshCw className="mt-1 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            {bn
              ? `অর্থাৎ: এআই ${n(threshold)}%-এর কম নিশ্চিত হলে, বা ছবি খারাপ হলে, আপনি কখনো একটি আন্দাজি উত্তর পাবেন না।`
              : `In short: if the AI is under ${threshold}% sure, or the photo is poor, you'll never be shown a guess.`}
          </p>
        </div>
      </section>

      {/* limits + transparency */}
      <section className="section-y">
        <div className="page-wrap grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-6 rounded-2xl bg-[var(--band)] p-6 text-[var(--band-ink)] sm:p-8 lg:col-span-7">
            <h2 className="display-3 flex items-center gap-3">
              <ShieldAlert className="h-6 w-6 shrink-0 text-[#f5b38f]" aria-hidden="true" />
              {bn ? "যেখানে এআই-এর ওপর একা ভরসা করবেন না" : "When not to rely on the AI alone"}
            </h2>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {MODEL_CONFIG.knownLimitations[locale].map((lim) => (
                <li key={lim} className="flex items-start gap-3 py-4 text-[15px] leading-relaxed text-[var(--band-ink)]/90">
                  <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-[#f5b38f]" aria-hidden="true" />
                  {lim}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[15px] text-[var(--band-muted)]">{bn ? "এর কোনোটি হলে সরাসরি বিশেষজ্ঞ দেখান।" : "If any of these apply, go straight to a specialist."}</p>
              <Link href="/dermatologists" className={buttonVariants({ variant: "inverse", size: "md", className: "shrink-0" })}>
                {bn ? "বিশেষজ্ঞ খুঁজুন" : "Find a dermatologist"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7">
              <h2 className="text-lg font-semibold">{bn ? "মডেলের তথ্য" : "Model facts"}</h2>
              <dl className="mt-3 divide-y divide-[var(--line)] text-sm">
                {spec.map((row) => (
                  <div key={row.k} className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[var(--muted)]">{row.k}</dt>
                    <dd className="text-right font-semibold">{row.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Info className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                {bn ? "নির্ভুলতা নিয়ে সৎ থাকা" : "Being honest about accuracy"}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-2)]">
                {bn
                  ? "ক্লিনিক্যাল যাচাই শেষ না হওয়া পর্যন্ত আমরা কোনো নির্ভুলতার শতাংশ প্রকাশ করি না। মডেলটি HAM10000 / ISIC ধাঁচের ৭-ধরনের গবেষণা তালিকার ওপর ভিত্তি করে তৈরি।"
                  : `We publish no accuracy percentages until clinical validation is done. The model is based on the ${MODEL_CONFIG.statsPlaceholders.datasetInfo}.`}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                {bn
                  ? "পাবলিক ডেটাসেটে গাঢ় ত্বকের (ফিটজপ্যাট্রিক V–VI) ছবি কম। তাই গাঢ় ত্বকে ফল অনিশ্চিত হলে অবশ্যই ডাক্তার দেখান।"
                  : "Public datasets have fewer photos of darker skin (Fitzpatrick V–VI). On darker skin, if a result feels uncertain, always see a doctor."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* classes */}
      <section className="section-y border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="page-wrap space-y-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-4">
              <h2 className="display-2">{bn ? `যে ${n(classes.length)} ধরনের দাগ এআই চেনে` : `The ${classes.length} types the AI recognises`}</h2>
              <p className="lede">
                {bn ? "এর বাইরের কোনো দাগ হলে এআই ভুল করতে পারে — তখন ডাক্তার দেখান।" : "For anything outside these, the AI can be wrong — see a doctor instead."}
              </p>
            </div>
            <Link href="/learn/conditions" className={buttonVariants({ variant: "outline", size: "md", className: "shrink-0" })}>
              {bn ? "প্রতিটি ধরন বিস্তারিত" : "Each type in detail"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((cls) => {
              const high = cls.concernLevel === "high";
              return (
                <li key={cls.id} className="flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-lg font-semibold leading-snug">{bn ? cls.patientNameBn : cls.patientName}</p>
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                        high ? "bg-[#dc2626]/10 text-[#b91c1c] dark:text-[#f87171]" : "bg-[#16a34a]/10 text-[#15803d] dark:text-[#4ade80]"
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", high ? "bg-[#dc2626]" : "bg-[#16a34a]")} />
                      {high ? (bn ? "গুরুত্ব দিন" : "Take seriously") : bn ? "সাধারণত নিরীহ" : "Usually harmless"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13px] text-[var(--muted)]">{cls.technicalName}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-2)]">{bn ? cls.shortDescriptionBn : cls.shortDescription}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* changelog */}
      <section className="section-y">
        <div className="page-wrap grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <h2 className="display-2">{bn ? "মডেলের আপডেট" : "Model updates"}</h2>
            <p className="lede">{bn ? "প্রতিটি সংস্করণে কী বদলেছে।" : "What changed in each version."}</p>
          </div>
          <ol className="relative border-l border-[var(--line-strong)] lg:col-span-8">
            {CHANGELOG.map((entry, i) => (
              <li key={entry.version} className="relative pb-10 pl-8 last:pb-0">
                <span
                  className={cn(
                    "absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--bg)]",
                    i === 0 ? "bg-[var(--primary)]" : "bg-[var(--line-strong)]"
                  )}
                />
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-mono text-base font-semibold">{entry.version}</span>
                  <span className="text-sm text-[var(--muted)]">{n(entry.date)}</span>
                  {i === 0 && (
                    <span className="rounded-full bg-[var(--primary-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--primary)]">
                      {bn ? "বর্তমান" : "Current"}
                    </span>
                  )}
                </div>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--ink-2)]">{t(entry.notes)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="page-wrap mt-16">
          <div className="flex flex-col gap-5 rounded-2xl bg-[var(--primary-tint)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-3 text-[15px] font-medium">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              <span>{APP_CONFIG.disclaimer[locale]}</span>
            </div>
            <Link href="/scan" className={buttonVariants({ variant: "primary", size: "md", className: "shrink-0" })}>
              {tPages("tryGuestScan")}
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
