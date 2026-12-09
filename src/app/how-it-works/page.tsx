import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Cpu,
  Focus,
  Layers,
  ListChecks,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Stethoscope,
  Sun,
  Timer,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { type AppLocale } from "@/config/app";
import { MODEL_CONFIG } from "@/config/model";
import { SKIN_PHOTOS, SkinPhoto } from "@/components/home/SkinPhoto";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type L = { en: string; bn: string };
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const STEPS: { title: L; desc: L; get: L; time: L; icon: typeof Camera }[] = [
  {
    icon: Camera,
    title: { en: "Take a clear photo", bn: "স্পষ্ট ছবি তুলুন" },
    desc: {
      en: "In soft daylight, 10–15 cm away, with the spot in the middle. Location data is removed from the photo before it leaves your phone.",
      bn: "নরম দিনের আলোয়, ১০–১৫ সেমি দূর থেকে, দাগটি মাঝখানে রেখে। ছবি ফোন থেকে যাওয়ার আগেই লোকেশন তথ্য মুছে ফেলা হয়।",
    },
    get: { en: "A photo the AI can read", bn: "এআই-এর পড়ার মতো ছবি" },
    time: { en: "30 sec", bn: "৩০ সেকেন্ড" },
  },
  {
    icon: ListChecks,
    title: { en: "Answer six yes/no questions", bn: "ছয়টি হ্যাঁ/না প্রশ্নের উত্তর দিন" },
    desc: {
      en: "Five ABCDE signs and one red-flag symptom. A red flag — bleeding, pain, fast growth — always outranks the AI score.",
      bn: "পাঁচটি ABCDE লক্ষণ আর একটি জরুরি উপসর্গ। রক্তপাত, ব্যথা বা দ্রুত বৃদ্ধির মতো জরুরি লক্ষণ সবসময় এআই স্কোরের চেয়ে বেশি গুরুত্ব পায়।",
    },
    get: { en: "Your symptoms on record", bn: "আপনার উপসর্গের রেকর্ড" },
    time: { en: "1 min", bn: "১ মিনিট" },
  },
  {
    icon: Cpu,
    title: { en: "The AI checks quality, then the pattern", bn: "এআই আগে মান, তারপর ধরন যাচাই করে" },
    desc: {
      en: "First it checks light and focus. Then it compares the spot with 7 common types and combines that with your answers.",
      bn: "প্রথমে আলো ও ফোকাস যাচাই হয়। তারপর দাগটিকে ৭টি সাধারণ ধরনের সাথে মিলিয়ে দেখে, আর আপনার উত্তরের সাথে একসাথে বিচার করে।",
    },
    get: { en: "One plain next step, with reasons", bn: "কারণসহ একটি সহজ পরবর্তী পদক্ষেপ" },
    time: { en: "~30 sec", bn: "~৩০ সেকেন্ড" },
  },
  {
    icon: TrendingUp,
    title: { en: "Track it, and share when needed", bn: "ট্র্যাক করুন, প্রয়োজনে শেয়ার করুন" },
    desc: {
      en: "Pin the spot on your body map, compare it month to month, and send a PDF or a time-limited link to a verified dermatologist.",
      bn: "বডি ম্যাপে দাগটি পিন করুন, মাসে মাসে তুলনা করুন, আর যাচাইকৃত বিশেষজ্ঞকে পিডিএফ বা সময়সীমাবদ্ধ লিংক পাঠান।",
    },
    get: { en: "A history a doctor can use", bn: "ডাক্তারের কাজে লাগার মতো ইতিহাস" },
    time: { en: "Ongoing", bn: "চলমান" },
  },
];

const TIPS: { icon: typeof Sun; title: L; detail: L }[] = [
  {
    icon: Sun,
    title: { en: "Soft daylight", bn: "নরম দিনের আলো" },
    detail: { en: "Stand by a window. No flash, no yellow bulbs.", bn: "জানালার পাশে দাঁড়ান। ফ্ল্যাশ বা হলুদ বাতি নয়।" },
  },
  {
    icon: Focus,
    title: { en: "10–15 cm, tap to focus", bn: "১০–১৫ সেমি, ট্যাপ করে ফোকাস" },
    detail: { en: "Hold the phone parallel to the skin so edges stay sharp.", bn: "ফোন ত্বকের সমান্তরালে রাখুন, যাতে কিনারা স্পষ্ট থাকে।" },
  },
  {
    icon: Ruler,
    title: { en: "A coin beside it", bn: "পাশে একটি কয়েন" },
    detail: { en: "It shows the size, so changes are easy to see later.", bn: "এতে আকার বোঝা যায়, পরে পরিবর্তন ধরা সহজ হয়।" },
  },
];

const LEVELS: { icon: typeof Clock; tone: string; tint: string; title: L; means: L; todo: L }[] = [
  {
    icon: CheckCircle2,
    tone: "bg-[#16a34a]",
    tint: "text-[#15803d] dark:text-[#4ade80]",
    title: { en: "Monitor at home", bn: "বাসায় নজর রাখুন" },
    means: { en: "A low-concern pattern and no red flags.", bn: "কম ঝুঁকির ধরন, কোনো জরুরি লক্ষণ নেই।" },
    todo: { en: "Re-scan in 3 months; we'll remind you.", bn: "৩ মাস পর আবার স্ক্যান করুন — আমরা মনে করিয়ে দেব।" },
  },
  {
    icon: Clock,
    tone: "bg-[#d97706]",
    tint: "text-[#b45309] dark:text-[#fbbf24]",
    title: { en: "Check within a few weeks", bn: "কয়েক সপ্তাহের মধ্যে দেখান" },
    means: { en: "Some signs are worth a professional look.", bn: "কিছু লক্ষণ বিশেষজ্ঞকে দেখানো উচিত।" },
    todo: { en: "Book a dermatologist when it suits you.", bn: "সুবিধামতো চর্মরোগ বিশেষজ্ঞের সময় নিন।" },
  },
  {
    icon: AlertTriangle,
    tone: "bg-[#dc2626]",
    tint: "text-[#b91c1c] dark:text-[#f87171]",
    title: { en: "See a dermatologist soon", bn: "দ্রুত বিশেষজ্ঞ দেখান" },
    means: { en: "A high-concern pattern, or a red flag.", bn: "উচ্চ ঝুঁকির ধরন, বা জরুরি লক্ষণ।" },
    todo: { en: "Book this week and share your report.", bn: "এই সপ্তাহেই সময় নিন, রিপোর্ট শেয়ার করুন।" },
  },
  {
    icon: RefreshCw,
    tone: "bg-[#64748b]",
    tint: "text-[#475569] dark:text-[#cbd5e1]",
    title: { en: "Retake or consult", bn: "আবার তুলুন বা পরামর্শ নিন" },
    means: { en: "The photo was unclear or the AI wasn't sure.", bn: "ছবি অস্পষ্ট, বা এআই নিশ্চিত নয়।" },
    todo: { en: "Retake in better light, or ask a doctor.", bn: "ভালো আলোয় আবার তুলুন, বা ডাক্তারকে জিজ্ঞেস করুন।" },
  },
];

export default async function HowItWorksPage() {
  const locale = (await getLocale()) as AppLocale;
  const bn = locale === "bn";
  const t = (o: L) => o[locale];
  const n = (x: number | string) => (bn ? bnNum(x) : String(x));
  const tPages = await getTranslations("pages");
  const tCommon = await getTranslations("common");
  const threshold = Math.round(MODEL_CONFIG.confidenceThreshold * 100);

  const facts = [
    { icon: Timer, v: bn ? "~২ মিনিট" : "~2 min", k: bn ? "পুরো পরীক্ষায় সময় লাগে" : "for a whole check" },
    { icon: Layers, v: n(MODEL_CONFIG.supportedClassCount), k: bn ? "ধরনের দাগ চেনে" : "types of spot recognised" },
    { icon: ShieldCheck, v: `${n(threshold)}%`, k: bn ? "এর কম নিশ্চিত হলে অনুমান করে না" : "below this, it never guesses" },
  ];

  return (
    <PageShell>
      <PageHero
        eyebrow={tCommon("howItWorks")}
        title={tPages("howTitle")}
        lede={tPages("howSub")}
        actions={
          <>
            <Link href="/scan" className={buttonVariants({ variant: "primary", size: "lg" })}>
              {tPages("tryGuestScan")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/about-ai" className={buttonVariants({ variant: "outline", size: "lg" })}>
              {tPages("aboutAiLimits")}
            </Link>
          </>
        }
      />

      {/* at a glance */}
      <section aria-label={bn ? "এক নজরে" : "At a glance"} className="pb-4">
        <div className="page-wrap">
          <dl className="grid grid-cols-1 divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--surface)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {facts.map((f) => (
              <div key={f.k} className="flex items-center gap-4 px-6 py-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-tint)] text-[var(--primary)]">
                  <f.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dd className="text-2xl font-semibold leading-tight">{f.v}</dd>
                  <dt className="text-sm text-[var(--muted)]">{f.k}</dt>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* steps */}
      <section className="section-y">
        <div className="page-wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <h2 className="display-2">{bn ? "চার ধাপে পুরো প্রক্রিয়া" : "The whole process, in four steps"}</h2>
            <p className="lede">
              {bn
                ? "প্রতিটি ধাপে আপনি কী করবেন, কতক্ষণ লাগবে আর শেষে কী পাবেন — এখানে সব আছে।"
                : "What you do at each step, how long it takes, and what you get at the end."}
            </p>
          </div>

          <ol className="relative space-y-4 lg:col-span-8">
            <span aria-hidden="true" className="absolute bottom-10 left-[1.95rem] top-10 hidden w-px bg-[var(--line-strong)] sm:block" />
            {STEPS.map((s, i) => (
              <li key={s.title.en} className="relative flex gap-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
                <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-solid)] text-sm font-semibold text-white ring-4 ring-[var(--surface)]">
                  {n(i + 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <h3 className="text-lg font-semibold leading-snug">{t(s.title)}</h3>
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--muted)]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {t(s.time)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink-2)]">{t(s.desc)}</p>
                  <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[var(--surface-subtle)] px-3 py-1.5 text-[13px] text-[var(--ink-2)]">
                    <s.icon className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                    <span className="text-[var(--muted)]">{bn ? "আপনি পাবেন:" : "You get:"}</span>
                    <span className="font-semibold text-[var(--ink)]">{t(s.get)}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* photo guide */}
      <section className="section-y border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="page-wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-6">
            <h2 className="display-2">{tPages("photoGuideTitle")}</h2>
            <p className="lede">{tPages("photoGuideSub")}</p>
            <ul className="space-y-3">
              {TIPS.map((tip) => (
                <li key={tip.title.en} className="flex items-start gap-4 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-tint)] text-[var(--primary)]">
                    <tip.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{t(tip.title)}</span>
                    <span className="mt-0.5 block text-[15px] leading-relaxed text-[var(--ink-2)]">{t(tip.detail)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {[
              { good: true, label: bn ? "সঠিক" : "Do", note: bn ? "স্পষ্ট, মাঝখানে, দিনের আলো" : "Sharp, centred, daylight" },
              { good: false, label: bn ? "ভুল" : "Don't", note: bn ? "অন্ধকার, ঝাপসা, ফ্ল্যাশ" : "Dark, blurry, flash glare" },
            ].map((c) => (
              <figure key={c.label} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)]">
                <div className="relative">
                  <SkinPhoto
                    src={SKIN_PHOTOS.moleClinical}
                    alt={c.good ? (bn ? "দিনের আলোয় তোলা স্পষ্ট তিলের ছবি" : "Sharp daylight photo of a mole") : bn ? "অন্ধকার ও ঝাপসা তিলের ছবি" : "Dark, blurry photo of the same mole"}
                    zoom={c.good ? 1.5 : 1.15}
                    focus={c.good ? "50% 48%" : "42% 56%"}
                    className="aspect-square w-full"
                    imgClassName={cn(!c.good && "blur-[5px] brightness-[0.5] saturate-[0.7]")}
                  />
                  <span
                    className={cn(
                      "absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-white",
                      c.good ? "bg-[#16a34a]" : "bg-[#dc2626]"
                    )}
                  >
                    {c.good ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <XCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                    {c.label}
                  </span>
                </div>
                <figcaption className="px-4 py-3 text-sm font-medium text-[var(--ink-2)]">{c.note}</figcaption>
              </figure>
            ))}
            <p className="col-span-2 text-[13px] leading-relaxed text-[var(--muted)]">
              {bn
                ? "ছবি অন্ধকার বা ঝাপসা হলে অ্যাপ নিজেই আবার তুলতে বলবে — ফলাফল অনুমান করবে না।"
                : "If a photo is too dark or blurry, the app asks you to retake it instead of guessing."}
            </p>
          </div>
        </div>
      </section>

      {/* reading the result */}
      <section className="section-y">
        <div className="page-wrap space-y-10">
          <div className="max-w-2xl space-y-4">
            <h2 className="display-2">{bn ? "ফলাফলে যে চারটি পরামর্শ দেখবেন" : "The four results you can get"}</h2>
            <p className="lede">
              {bn
                ? "প্রতিটি ফলাফল এই চারটির একটি — সাথে থাকে কেন এল, আর এখন কী করবেন।"
                : "Every result is one of these four — always with why it came out, and what to do now."}
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEVELS.map((lv) => (
              <li key={lv.title.en} className="flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl text-white", lv.tone)}>
                  <lv.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className={cn("mt-4 text-lg font-semibold leading-snug", lv.tint)}>{t(lv.title)}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink-2)]">{t(lv.means)}</p>
                <p className="mt-auto border-t border-[var(--line)] pt-3 text-sm leading-relaxed">
                  <span className="font-semibold">{bn ? "করণীয়: " : "Do: "}</span>
                  <span className="text-[var(--ink-2)]">{t(lv.todo)}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* safety threshold */}
      <section className="pb-20 sm:pb-28">
        <div className="page-wrap">
          <div className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-2xl bg-[var(--band)] p-8 text-[var(--band-ink)] sm:p-12 lg:grid-cols-12 lg:p-14">
            <div className="space-y-5 lg:col-span-8">
              <h2 className="display-2">
                {bn ? `এআই ${bnNum(threshold)}%-এর কম নিশ্চিত হলে কী হয়?` : `What if the AI is less than ${threshold}% sure?`}
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--band-muted)] sm:text-lg">
                {bn
                  ? "তখন কোনো ধরন অনুমান করা হয় না। বরং “আবার ছবি তুলুন বা পরামর্শ নিন” দেখানো হয়, আর জরুরি লক্ষণ থাকলে সরাসরি ডাক্তার দেখাতে বলা হয়।"
                  : "It doesn't guess a type. You see “Retake or consult” instead, and if you marked a red flag you're told to see a doctor directly."}
              </p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <Link href="/scan" className={buttonVariants({ variant: "inverse", size: "lg", className: "w-full sm:w-auto" })}>
                  {tPages("tryGuestScan")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/learn/abcde"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/10 sm:h-[3.25rem] sm:px-7"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  {bn ? "ABCDE গাইড পড়ুন" : "Read the ABCDE guide"}
                </Link>
              </div>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <div className="flex items-center gap-4 lg:flex-col lg:items-end">
                <span className="text-7xl font-semibold leading-none text-[#8fd0ff] sm:text-8xl">
                  &lt;{bn ? bnNum(threshold) : threshold}%
                </span>
                <span className="inline-flex items-center gap-2 text-sm text-[var(--band-muted)]">
                  <Stethoscope className="h-4 w-4" aria-hidden="true" />
                  {bn ? "→ আবার তুলুন বা পরামর্শ নিন" : "→ Retake or consult"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
