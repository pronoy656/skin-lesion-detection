"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  Focus,
  History,
  Languages,
  Layers,
  Link2,
  ListChecks,
  Lock,
  MapPin,
  RefreshCw,
  Ruler,
  ScanSearch,
  ShieldAlert,
  Stethoscope,
  Sun,
  TrendingUp,
  UserRound,
  XCircle,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/config/app";
import { LESION_CLASSES, MODEL_CONFIG } from "@/config/model";
import { DERMATOLOGISTS } from "@/mocks/public-content";
import { SKIN_PHOTOS, SkinPhoto } from "@/components/home/SkinPhoto";
import { HandPhoneHero } from "@/components/home/HandPhoneHero";
import { DoctorAvatar } from "@/components/home/DoctorAvatar";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { SafetyCheck } from "@/components/home/SafetyCheck";
import { ContactCta } from "@/components/home/ContactCta";
import { BrandMark } from "@/components/layout/BrandMark";
import { Highlight, PillBadge } from "@/components/layout/PageShell";
import { BodyMap, type BodyMapPin } from "@/components/ui/body-map";
import { buttonVariants } from "@/components/ui/button";
import { CompareSlider } from "@/components/ui/compare-slider";
import { TriageStatusBadge, type TriageLevel } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

const BODY_PINS: BodyMapPin[] = [
  {
    id: "p1",
    label: "Left Forearm Mole",
    region: "Left Arm / Shoulder",
    side: "front",
    x: 74,
    y: 34,
    level: "monitor",
  },
  {
    id: "p2",
    label: "Chest Sun Spot",
    region: "Chest / Upper Torso",
    side: "front",
    x: 45,
    y: 26,
    level: "check_soon",
  },
  {
    id: "p3",
    label: "Upper Back Spot",
    region: "Upper Back",
    side: "back",
    x: 38,
    y: 25,
    level: "see_doctor",
  },
];

const PIN_TEXT_BN: Record<string, { label: string; region: string }> = {
  p1: { label: "বাম বাহুর তিল", region: "বাম বাহু / কাঁধ" },
  p2: { label: "বুকের রোদে-পোড়া দাগ", region: "বুক / ওপরের ধড়" },
  p3: { label: "পিঠের ওপরের দাগ", region: "পিঠের ওপরের অংশ" },
};

const FAQ_ITEMS = [
  {
    q: { en: "Does this diagnose skin cancer?", bn: "এটি কি ত্বকের ক্যান্সার নির্ণয় করে?" },
    a: {
      en: "No. Every result is an AI-assisted educational analysis and triage suggestion — never a medical diagnosis. Only a qualified dermatologist can diagnose skin conditions.",
      bn: "না। প্রতিটি ফলাফল কেবল এআই-সহায়তা বিশ্লেষণ ও পরবর্তী পদক্ষেপের পরামর্শ — কখনোই চিকিৎসাগত রোগ নির্ণয় নয়। একমাত্র যোগ্য চর্মরোগ বিশেষজ্ঞই রোগ নির্ণয় করতে পারেন।",
    },
  },
  {
    q: { en: "How accurate is the AI model?", bn: "এআই মডেলটি কতটা নির্ভুল?" },
    a: {
      en: "Accuracy depends heavily on lighting, focus, and skin tone. We keep placeholder metrics transparently labeled in our model registry and hide class emphasis whenever confidence falls below 60%.",
      bn: "আলো, ফোকাস ও ত্বকের রঙের ওপর নির্ভুলতা নির্ভর করে। আত্মবিশ্বাস ৬০%-এর নিচে নামলে আমরা স্বয়ংক্রিয়ভাবে শ্রেণি গুরুত্ব না দিয়ে পুনরায় ছবি তুলতে বা ডাক্তার দেখাতে বলি।",
    },
  },
  {
    q: { en: "Are my skin photos private?", bn: "আমার ত্বকের ছবিগুলো কি গোপন থাকে?" },
    a: {
      en: "Yes. Location/EXIF metadata is stripped before upload, photos are stored privately, and dermatologists can only view records you explicitly grant consent to share.",
      bn: "হ্যাঁ। আপলোডের আগেই লোকেশন/EXIF তথ্য মুছে ফেলা হয় এবং আপনার স্পষ্ট সম্মতি ছাড়া কোনো চর্মরোগ বিশেষজ্ঞ আপনার ছবি দেখতে পারেন না।",
    },
  },
  {
    q: { en: "What if the result is unclear?", bn: "ফলাফল অস্পষ্ট হলে কী করব?" },
    a: {
      en: "Low-confidence or poor-quality images trigger an 'Uncertain — Retake or Consult' recommendation with step-by-step capture guidance.",
      bn: "ছবি অস্পষ্ট হলে বা আত্মবিশ্বাস কম থাকলে 'পুনরায় ছবি তুলুন বা পরামর্শ নিন' নির্দেশনা ও স্পষ্ট ছবি তোলার টিপস দেখানো হয়।",
    },
  },
  {
    q: { en: "How often should I re-check a spot?", bn: "একটি দাগ কতদিন পরপর পরীক্ষা করব?" },
    a: {
      en: "For a low-concern spot we remind you to re-check in 3 months. Do a quick self-exam every month, including palms, soles and nails, and check sooner if a spot grows, changes colour or shape, itches or bleeds.",
      bn: "কম ঝুঁকির দাগের জন্য ৩ মাস পর আবার পরীক্ষার রিমাইন্ডার দেওয়া হয়। প্রতি মাসে হাতের তালু, পায়ের তলা ও নখসহ নিজে একবার দেখে নিন; দাগ বড় হলে, রং বা আকার বদলালে, চুলকালে বা রক্ত পড়লে আগেই পরীক্ষা করুন।",
    },
  },
];

type L = { en: string; bn: string };

const HERO = {
  l1a: { en: "AI Skin Check", bn: "এআই স্কিন চেক" },
  l1b: { en: "by DermaScan", bn: "DermaScan-এ" },
  l2a: { en: "Understand Every", bn: "বুঝে নিন প্রতিটি" },
  l2b: { en: "Spot", bn: "দাগ" },
  sub: {
    en: "Photograph a mole or spot, get an AI-assisted next step in 30 seconds, track it on your body map, and share it with a verified dermatologist when you need one.",
    bn: "তিল বা দাগের ছবি তুলুন, ৩০ সেকেন্ডে এআই-সহায়িত পরবর্তী পদক্ষেপ জানুন, বডি ম্যাপে ট্র্যাক করুন এবং প্রয়োজনে যাচাইকৃত চর্মরোগ বিশেষজ্ঞের সাথে শেয়ার করুন।",
  },
  guideBtn: { en: "Read the Guide", bn: "গাইড পড়ুন" },
  promises: [
    { en: "A next step in about 30 seconds", bn: "প্রায় ৩০ সেকেন্ডে পরবর্তী পদক্ষেপ" },
    { en: "Guidance, never a diagnosis", bn: "নির্দেশনা, কখনো রোগ নির্ণয় নয়" },
    { en: "Location data removed from every photo", bn: "প্রতিটি ছবি থেকে লোকেশন তথ্য মুছে ফেলা হয়" },
  ],
};

const GUIDE_STEPS: { id: string; title: L; desc: L; icon: React.ComponentType<{ className?: string }> }[] = [
  {
    id: "step-1",
    icon: Camera,
    title: { en: "Take a clear photo", bn: "স্পষ্ট ছবি তুলুন" },
    desc: { en: "Daylight, 10–15 cm away, spot in the centre.", bn: "দিনের আলো, ১০–১৫ সেমি দূর, দাগ মাঝখানে।" },
  },
  {
    id: "step-2",
    icon: ListChecks,
    title: { en: "Answer 6 quick questions", bn: "৬টি দ্রুত প্রশ্নের উত্তর দিন" },
    desc: { en: "ABCDE signs and red-flag symptoms.", bn: "ABCDE লক্ষণ ও জরুরি উপসর্গ।" },
  },
  {
    id: "step-3",
    icon: ScanSearch,
    title: { en: "Read your result", bn: "ফলাফল বুঝে নিন" },
    desc: { en: "One plain next step, with the reasons.", bn: "কারণসহ একটি সহজ পরবর্তী পদক্ষেপ।" },
  },
  {
    id: "step-4",
    icon: MapPin,
    title: { en: "Track it over time", bn: "সময়ের সাথে ট্র্যাক করুন" },
    desc: { en: "Pin it on your body map and compare.", bn: "বডি ম্যাপে পিন করে তুলনা করুন।" },
  },
  {
    id: "step-5",
    icon: Stethoscope,
    title: { en: "Share with a doctor", bn: "ডাক্তারের সাথে শেয়ার করুন" },
    desc: { en: "Consent-based access for a specialist.", bn: "সম্মতি-ভিত্তিক বিশেষজ্ঞ অ্যাক্সেস।" },
  },
];

const PHOTO_TIPS: L[] = [
  { en: "Stand by a window in soft daylight — no flash, no yellow bulbs.", bn: "জানালার পাশে নরম দিনের আলোয় দাঁড়ান — ফ্ল্যাশ বা হলুদ বাতি নয়।" },
  { en: "Hold the phone 10–15 cm away, parallel to your skin, and tap to focus.", bn: "ফোন ১০–১৫ সেমি দূরে, ত্বকের সমান্তরালে রাখুন এবং ট্যাপ করে ফোকাস করুন।" },
  { en: "Keep some normal skin around the spot and a coin beside it for scale.", bn: "দাগের চারপাশে কিছু স্বাভাবিক ত্বক রাখুন এবং মাপের জন্য পাশে একটি কয়েন রাখুন।" },
  { en: "Location data (EXIF/GPS) is removed before the photo leaves your phone.", bn: "ছবি ফোন থেকে যাওয়ার আগেই লোকেশন তথ্য (EXIF/GPS) মুছে ফেলা হয়।" },
];

const LEVELS: { level: TriageLevel; title: L; desc: L }[] = [
  {
    level: "monitor",
    title: { en: "Monitor at home", bn: "বাসায় পর্যবেক্ষণ করুন" },
    desc: { en: "Low-concern pattern. We remind you to re-check in 3 months.", bn: "কম ঝুঁকির ধরন। ৩ মাস পর আবার পরীক্ষার রিমাইন্ডার দেওয়া হবে।" },
  },
  {
    level: "check_soon",
    title: { en: "Check within a few weeks", bn: "কয়েক সপ্তাহের মধ্যে দেখান" },
    desc: { en: "Some signs worth a professional look. Book when convenient.", bn: "কিছু লক্ষণ বিশেষজ্ঞকে দেখানো উচিত। সুবিধামতো সময় নিন।" },
  },
  {
    level: "see_doctor",
    title: { en: "See a dermatologist soon", bn: "দ্রুত চর্মরোগ বিশেষজ্ঞ দেখান" },
    desc: { en: "High-concern pattern or a red flag. Please book promptly.", bn: "উচ্চ ঝুঁকির ধরন বা জরুরি লক্ষণ। দ্রুত অ্যাপয়েন্টমেন্ট নিন।" },
  },
  {
    level: "uncertain",
    title: { en: "Retake or consult", bn: "আবার ছবি তুলুন বা পরামর্শ নিন" },
    desc: { en: "Confidence under 60% — we never guess. Retake in better light.", bn: "আত্মবিশ্বাস ৬০%-এর কম — আমরা অনুমান করি না। ভালো আলোয় আবার তুলুন।" },
  },
];

const LEVEL_TONES: Record<TriageLevel, { bg: string; ink: string; icon: React.ComponentType<{ className?: string }> }> = {
  monitor: { bg: "linear-gradient(150deg,#22c55e,#0f9d6b)", ink: "#0f8a5f", icon: CheckCircle2 },
  check_soon: { bg: "linear-gradient(150deg,#fbbf24,#d98a00)", ink: "#b37200", icon: Clock },
  see_doctor: { bg: "linear-gradient(150deg,#f87171,#d2452d)", ink: "#d2452d", icon: AlertTriangle },
  uncertain: { bg: "linear-gradient(150deg,#94a3b8,#64748b)", ink: "#64748b", icon: RefreshCw },
};


const SHARE_FACTS: { icon: React.ComponentType<{ className?: string }>; title: L; sub: L }[] = [
  { icon: FileText, title: { en: "PDF report", bn: "পিডিএফ রিপোর্ট" }, sub: { en: "Photos, answers and history", bn: "ছবি, উত্তর ও ইতিহাস" } },
  { icon: Link2, title: { en: "Expiring link", bn: "মেয়াদি লিংক" }, sub: { en: "48 hours, revoke any time", bn: "৪৮ ঘণ্টা, যেকোনো সময় বন্ধ" } },
  { icon: History, title: { en: "Access log", bn: "দেখার লগ" }, sub: { en: "See who opened it, when", bn: "কে, কখন খুলেছেন দেখুন" } },
];

const DOCTOR_BN: Record<string, { specialty: string; district: string; next: string }> = {
  "doc-thorne": { specialty: "পিগমেন্টেড দাগ ও ডার্মোস্কোপি", district: "অনলাইন", next: "আজ, বিকাল ৪:৩০" },
  "doc-rahman": { specialty: "সাধারণ ও পিগমেন্টারি চর্মরোগ", district: "ঢাকা", next: "আগামীকাল, সকাল ১১:০০" },
  "doc-lin": { specialty: "ত্বকের ক্যান্সার ও বায়োপসি", district: "ঢাকা", next: "আগামীকাল, বিকাল ৩:০০" },
};

const toBnDigits = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const STEP_COPY = {
  s1: {
    label: { en: "Before you scan", bn: "স্ক্যানের আগে" },
    title: { en: "Take a photo the AI can actually read", bn: "এমন ছবি তুলুন যা এআই ঠিকভাবে পড়তে পারে" },
    sub: {
      en: "Most unclear results come from blur and bad light. Thirty seconds of setup makes the check far more reliable.",
      bn: "বেশিরভাগ অস্পষ্ট ফলাফলের কারণ ঝাপসা ছবি ও খারাপ আলো। ৩০ সেকেন্ডের প্রস্তুতিতে পরীক্ষা অনেক নির্ভরযোগ্য হয়।",
    },
  },
  s2: {
    label: { en: "Safety questions", bn: "নিরাপত্তা প্রশ্ন" },
    title: { en: "Tell us what you have noticed", bn: "আপনি কী লক্ষ্য করেছেন তা জানান" },
    sub: {
      en: "Five ABCDE signs and one red-flag symptom — six simple yes/no questions. The real scan asks them too, and a red flag always outranks the AI score.",
      bn: "পাঁচটি ABCDE লক্ষণ আর একটি জরুরি উপসর্গ — ছয়টি সহজ হ্যাঁ/না প্রশ্ন। আসল স্ক্যানেও এগুলো জিজ্ঞেস করা হয়, আর জরুরি উপসর্গ থাকলে তা সবসময় এআই স্কোরের চেয়ে বেশি গুরুত্ব পায়।",
    },
  },
  s3: {
    label: { en: "Your result", bn: "আপনার ফলাফল" },
    title: { en: "One clear next step, never a diagnosis", bn: "একটি স্পষ্ট পরবর্তী পদক্ষেপ, কখনো রোগ নির্ণয় নয়" },
    sub: {
      en: "Every result is one of four next steps. Tap “Why this result?” on the card to see the rules that produced it.",
      bn: "প্রতিটি ফলাফল চারটি পরবর্তী পদক্ষেপের একটি। কার্ডে “কেন এই ফলাফল?” চাপলে কোন নিয়মে ফলাফল এসেছে তা দেখবেন।",
    },
  },
  s4: {
    label: { en: "Track changes", bn: "পরিবর্তন ট্র্যাক" },
    title: { en: "Pin every spot and compare it month to month", bn: "প্রতিটি দাগ পিন করুন এবং মাসে মাসে তুলনা করুন" },
    sub: {
      en: "Change is the strongest warning sign. Drag the slider to compare two checks, and tap a pin on the body map.",
      bn: "পরিবর্তনই সবচেয়ে বড় সতর্ক সংকেত। দুটি পরীক্ষা তুলনা করতে স্লাইডার টানুন এবং বডি ম্যাপের পিনে ট্যাপ করুন।",
    },
  },
  s5: {
    label: { en: "Get a second opinion", bn: "বিশেষজ্ঞের মতামত" },
    title: { en: "Share with a verified dermatologist", bn: "যাচাইকৃত চর্মরোগ বিশেষজ্ঞের সাথে শেয়ার করুন" },
    sub: {
      en: "Send a PDF report or a time-limited link. Doctors only see what you share, and every view is logged.",
      bn: "পিডিএফ রিপোর্ট বা সময়সীমাবদ্ধ লিংক পাঠান। ডাক্তার শুধু আপনার শেয়ার করা তথ্য দেখেন এবং প্রতিটি দেখা লগ হয়।",
    },
  },
};

function StepIntro({
  n,
  label,
  title,
  sub,
  center = false,
}: {
  n: number;
  label: string;
  title: string;
  sub: string;
  center?: boolean;
}) {
  return (
    <div className={cn("space-y-5", center && "mx-auto flex max-w-3xl flex-col items-center text-center")}>
      <PillBadge tag={`0${n}`}>{label}</PillBadge>
      <h2 className="display-2">
        <Highlight text={title} />
      </h2>
      <p className="lede max-w-xl">{sub}</p>
    </div>
  );
}

export function HomeLanding() {
  const t = useTranslations("foundation");
  const tCommon = useTranslations("common");
  const tTriage = useTranslations("triage");
  const locale = useLocale() as AppLocale;
  const L = (o: L) => o[locale];

  const [heatmapOn, setHeatmapOn] = React.useState(false);
  const [whyOpen, setWhyOpen] = React.useState(true);
  const bodyPins = React.useMemo<BodyMapPin[]>(
    () => (locale === "bn" ? BODY_PINS.map((p) => ({ ...p, ...PIN_TEXT_BN[p.id] })) : BODY_PINS),
    [locale]
  );
  const [selectedPinId, setSelectedPinId] = React.useState(BODY_PINS[0].id);
  const selectedPin = bodyPins.find((p) => p.id === selectedPinId) ?? bodyPins[0];
  const setSelectedPin = (pin: BodyMapPin) => setSelectedPinId(pin.id);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);


  const trustFacts = [
    { title: t("trustClassesTitle"), sub: t("trustClassesSub"), icon: Layers },
    { title: t("trustGuardTitle"), sub: t("trustGuardSub"), icon: ShieldAlert },
    { title: t("trustConsentTitle"), sub: t("trustConsentSub"), icon: Lock },
    { title: t("trustBilingualTitle"), sub: t("trustBilingualSub"), icon: Languages },
  ];

  const heroButtons = (
    <>
      <Link href="/scan" className={buttonVariants({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}>
        {tCommon("startSkinCheck")}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <a href="#guide" className={buttonVariants({ variant: "outline", size: "lg", className: "w-full sm:w-auto" })}>
        {L(HERO.guideBtn)}
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </a>
    </>
  );

  const bn = locale === "bn";

  const trustRow = (
    <div className="flex items-center gap-3.5">
      <div className="flex -space-x-2.5">
        {DERMATOLOGISTS.slice(0, 3).map((doc) => (
          <DoctorAvatar key={doc.id} id={doc.id} name={doc.name} className="h-9 w-9 rounded-full ring-[2.5px] ring-[var(--bg)]" />
        ))}
      </div>
      <div className="text-left leading-tight">
        <p className="text-sm font-semibold tracking-tight">{bn ? "যাচাইকৃত চর্মরোগ বিশেষজ্ঞ" : "Verified dermatologists"}</p>
        <p className="mt-1 text-xs text-[var(--muted)]">{bn ? "প্রয়োজনে এক ট্যাপে রিপোর্ট শেয়ার" : "Share your report in one tap"}</p>
      </div>
    </div>
  );

  /** Desktop hero card: a short user guide — what you can do here, each a link. */
  const GUIDE_ACTIONS = [
    {
      href: "/scan",
      icon: Camera,
      title: { en: "Scan a spot", bn: "দাগ স্ক্যান করুন" },
      sub: { en: "One photo + 6 quick questions", bn: "একটি ছবি + ৬টি দ্রুত প্রশ্ন" },
      tone: "bg-[var(--primary-tint)] text-[var(--primary)]",
    },
    {
      href: "/dashboard/user",
      icon: History,
      title: { en: "Watch for changes", bn: "পরিবর্তন খেয়াল করুন" },
      sub: { en: "Compare every re-scan over time", bn: "প্রতিটি স্ক্যান সময়ের সাথে তুলনা" },
      tone: "bg-[#e7f8ef] text-[#0f8a5f] dark:bg-[#0f8a5f]/20 dark:text-[#4fd1a0]",
    },
    {
      href: "/dashboard/user",
      icon: Bell,
      title: { en: "Get reminders", bn: "রিমাইন্ডার পান" },
      sub: { en: "We nudge you when it's time to re-check", bn: "আবার দেখার সময় হলে জানিয়ে দিই" },
      tone: "bg-[#fff4e0] text-[#b45309] dark:bg-[#b45309]/20 dark:text-[#fbbf24]",
    },
    {
      href: "/dashboard/user",
      icon: UserRound,
      title: { en: "Your profile & reports", bn: "প্রোফাইল ও রিপোর্ট দেখুন" },
      sub: { en: "History, body map and shared links", bn: "ইতিহাস, বডি ম্যাপ আর শেয়ার লিংক" },
      tone: "bg-[#efe9ff] text-[#6d28d9] dark:bg-[#6d28d9]/20 dark:text-[#c4b5fd]",
    },
  ];

  const guideCard = (
    <div className="w-full rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-5 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04),0_32px_64px_-32px_rgba(11,58,143,0.3)]">
      <div className="flex items-center gap-3">
        <BrandMark className="h-10 w-10 shrink-0 rounded-xl" />
        <div className="min-w-0 leading-tight">
          <p className="text-[15px] font-semibold tracking-tight">{bn ? "কীভাবে ব্যবহার করবেন" : "How to use DermaScan"}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">{bn ? "চারটি সহজ কাজ, যেকোনো সময়" : "Four simple things, any time"}</p>
        </div>
      </div>

      <ol className="mt-4 space-y-1">
        {GUIDE_ACTIONS.map((a, i) => {
          const Icon = a.icon;
          return (
            <li key={a.title.en}>
              <Link
                href={a.href}
                className="group flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-[var(--surface-subtle)]"
              >
                <span className={cn("relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", a.tone)}>
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--surface)] text-[9px] font-bold text-[var(--ink-2)] ring-1 ring-[var(--line)]">
                    {bn ? "১২৩৪"[i] : i + 1}
                  </span>
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-semibold tracking-tight text-[var(--ink)]">{L(a.title)}</span>
                  <span className="mt-0.5 block truncate text-xs text-[var(--muted)]">{L(a.sub)}</span>
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--primary)]"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ol>

      <Link
        href="/scan"
        className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,var(--primary-bright),var(--primary))] text-sm font-semibold text-white shadow-[0_10px_22px_-10px_var(--glow)] transition-opacity hover:opacity-95"
      >
        {bn ? "ফ্রি স্কিন চেক শুরু করুন" : "Start a free skin check"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)]">
      {/* ───────────── Hero ───────────── */}
      {/* pulled up under the sticky navbar so the bar shows the hero colour until you scroll */}
      <section className="relative -mt-[calc(4rem+1px)] flex min-h-[100svh] flex-col overflow-hidden pt-16 sm:-mt-[calc(4.5rem+1px)] sm:pt-[4.5rem] lg:h-[100svh] lg:min-h-[44rem] xl:min-h-[46rem]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-glow" />
        {/* soft blue light around the hero */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-14rem] h-[38rem] w-[80rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(64,156,255,0.38),transparent)] blur-2xl" />
          <div className="absolute -left-48 top-[30%] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(closest-side,rgba(124,196,255,0.5),transparent)] blur-3xl" />
          <div className="absolute -right-48 top-[18%] h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(closest-side,rgba(47,155,255,0.38),transparent)] blur-3xl" />
          <div className="absolute bottom-[-10rem] left-1/2 h-[30rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(11,114,224,0.22),transparent)] blur-3xl" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dot-ground opacity-40 [mask-image:radial-gradient(ellipse_55%_50%_at_50%_15%,black,transparent_75%)]"
        />

        {/*
          Desktop design (3 columns under a centred heading) starts at lg (1024px), not xl,
          so mid-size laptops (1024–1279px) get the same layout as desktops instead of the
          stacked phone/tablet one. At xl and up the classes match the original design.
        */}
        <div className="page-wrap relative flex shrink-0 flex-col items-center pt-10 text-center sm:pt-14 xl:pt-16">
          <h1 className="enter max-w-none font-heading text-[clamp(2.4rem,0.8rem+5vw,5.25rem)] !leading-[1.12] tracking-[-0.045em] [animation-delay:60ms]">
            <span className="text-gradient font-semibold">{L(HERO.l1a)}</span>{" "}
            <span className="font-normal text-[var(--muted)]">{L(HERO.l1b)}</span>
            <br className="hidden sm:block" />{" "}
            <span className="font-normal text-[var(--muted)]">{L(HERO.l2a)}</span>{" "}
            <span className="font-semibold text-[var(--ink)]">{L(HERO.l2b)}</span>
          </h1>

          {/* phone & tablet: text and buttons stay centred above the phone */}
          <p className="lede enter mx-auto mt-6 max-w-[46rem] [animation-delay:120ms] lg:hidden">{L(HERO.sub)}</p>
          <div className="enter mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row [animation-delay:180ms] lg:hidden">
            {heroButtons}
          </div>
          <div className="enter mt-8 flex justify-center [animation-delay:200ms] lg:hidden">{trustRow}</div>
        </div>

        {/* Phone stage */}
        <div className="page-wrap relative mt-8 pb-6 lg:mt-6 lg:min-h-0 lg:flex-1 lg:pb-0">
          <div className="grid grid-cols-1 items-center gap-8 lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-12">
            {/* desktop left: text, buttons, trust */}
            <div className="enter hidden text-left [animation-delay:120ms] lg:block">
              <p className="max-w-[27rem] text-base leading-relaxed text-[var(--ink-2)] xl:text-lg">{L(HERO.sub)}</p>
              <div className="mt-6 flex flex-nowrap gap-2.5 xl:mt-8 [&>a]:shrink-0 [&>a]:whitespace-nowrap [&>a]:px-5! xl:[&>a]:px-6!">{heroButtons}</div>
              {/* short mid-size laptops have no room for it beside the phone */}
              <div className="mt-6 max-w-[27rem] border-t border-[var(--line)] pt-5 max-xl:[@media(max-height:46rem)]:hidden xl:mt-10 xl:pt-6">{trustRow}</div>
            </div>

            {/* centre: the hand-held phone, sized to the screen height on desktop */}
            <div className="enter relative [animation-delay:240ms] [mask-image:linear-gradient(to_bottom,black_86%,transparent)] lg:flex lg:h-full lg:items-end lg:justify-center lg:self-stretch">
              <HandPhoneHero locale={locale} className="lg:h-full lg:max-h-[46rem] lg:w-auto" />
            </div>

            {/* desktop only (1280px+): one real product card; hidden on mid-size laptops, tablets and phones */}
            <div className="enter hidden justify-end [animation-delay:300ms] xl:flex">
              <div className="w-full max-w-[21rem]">{guideCard}</div>
            </div>
          </div>

        </div>
      </section>

      {/* ───────────── Trust strip ───────────── */}
      <section className="pb-6 pt-4 sm:pt-0">
        <div className="page-wrap">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--line)] shadow-[var(--shadow-soft)] lg:grid-cols-4">
            {trustFacts.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex flex-col gap-3 bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-tint)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="font-semibold tracking-tight">{f.title}</dt>
                    <dd className="text-[13px] leading-snug text-[var(--muted)]">{f.sub}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      {/* ───────────── Guide overview ───────────── */}
      <section id="guide" className="section-y relative scroll-mt-20 overflow-hidden border-y border-[var(--line)] bg-[linear-gradient(180deg,var(--surface)_0%,var(--bg)_100%)]">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[26rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary-bright)_14%,transparent),transparent)] blur-2xl" />
        <div className="page-wrap">
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-7">
              <PillBadge tag={null}>{bn ? "ব্যবহার নির্দেশিকা" : "User guide"}</PillBadge>
              <h2 className="display-2">
                {bn ? (
                  <>
                    <span className="text-gradient">পাঁচ ধাপে</span> DermaScan ব্যবহার করুন
                  </>
                ) : (
                  <>
                    How to use DermaScan in <span className="text-gradient">five steps</span>
                  </>
                )}
              </h2>
            </div>
            <p className="lede lg:col-span-5 lg:pb-2">
              {bn
                ? "প্রথম ছবি থেকে বিশেষজ্ঞের মতামত পর্যন্ত — প্রতিটি ধাপ নিচে সহজভাবে বোঝানো হয়েছে, সাথে চেষ্টা করার মতো উদাহরণ।"
                : "From your first photo to a specialist's opinion — every step is explained below, with a live example you can try."}
            </p>
          </div>

          <ol className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-5">
            {GUIDE_STEPS.map((s, i) => {
              const Icon = s.icon;
              const num = bn ? toBnDigits(`0${i + 1}`) : `0${i + 1}`;
              return (
                <li key={s.id} className={cn("flex", i === 4 && "sm:col-span-2 lg:col-span-1")}>
                  <a
                    href={`#${s.id}`}
                    className="group relative flex w-full flex-col overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_18px_40px_-32px_rgba(11,58,143,0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--primary)_30%,var(--line))] hover:shadow-[0_1px_2px_rgba(16,24,40,0.04),0_28px_56px_-30px_rgba(11,58,143,0.45)]"
                  >
                    {/* soft light in the corner */}
                    <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary-bright)_16%,transparent),transparent)] opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

                    <span className="relative flex items-start justify-between gap-3">
                      <span
                        aria-hidden="true"
                        className="font-heading text-[3.25rem] font-semibold leading-[0.9] tracking-[-0.04em] text-[color-mix(in_srgb,var(--primary-bright)_38%,transparent)]"
                      >
                        {num}
                      </span>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-tint)] text-[var(--primary)] transition-all duration-300 group-hover:bg-[linear-gradient(140deg,var(--primary-bright),var(--primary))] group-hover:text-white group-hover:shadow-[0_10px_24px_-10px_var(--glow)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </span>

                    <span className="relative mt-8 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                      {bn ? `ধাপ ${toBnDigits(i + 1)}` : `Step ${i + 1}`}
                    </span>
                    <h3 className="relative mt-1.5 text-lg font-semibold leading-snug tracking-tight">{L(s.title)}</h3>
                    <p className="relative mt-2 text-sm leading-relaxed text-[var(--muted)]">{L(s.desc)}</p>

                    {/* progress through the five steps */}
                    <span className="relative mt-auto pt-7">
                      <span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                        <span
                          className="block h-full rounded-full bg-[linear-gradient(90deg,var(--primary-bright),var(--primary))]"
                          style={{ width: `${((i + 1) / GUIDE_STEPS.length) * 100}%` }}
                        />
                      </span>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]">
                        {bn ? "ধাপটি দেখুন" : "View step"}
                        <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ───────────── Step 1: photo ───────────── */}
      <section id="step-1" className="section-y scroll-mt-16 border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="page-wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-8">
            <StepIntro n={1} label={L(STEP_COPY.s1.label)} title={L(STEP_COPY.s1.title)} sub={L(STEP_COPY.s1.sub)} />
            <ul className="space-y-3">
              {PHOTO_TIPS.map((tip) => (
                <li key={tip.en} className="flex items-start gap-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  {L(tip)}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative rounded-[2rem] bg-[var(--bg)] p-4 hero-glow sm:p-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { good: true, label: locale === "bn" ? "সঠিক" : "Do", note: locale === "bn" ? "স্পষ্ট, মাঝখানে, দিনের আলো" : "Sharp, centred, daylight" },
                { good: false, label: locale === "bn" ? "ভুল" : "Don't", note: locale === "bn" ? "অন্ধকার, ঝাপসা, ফ্ল্যাশ" : "Dark, blurry, flash glare" },
              ].map((c) => (
                <div key={c.label} className="space-y-3 rounded-[1.5rem] glass p-3">
                  <div className="relative overflow-hidden rounded-2xl">
                    <SkinPhoto
                      src={SKIN_PHOTOS.moleClinical}
                      alt={c.good ? (locale === "bn" ? "দিনের আলোয় তোলা স্পষ্ট তিলের ছবি" : "Sharp daylight photo of a mole, centred") : (locale === "bn" ? "অন্ধকার ও ঝাপসা তিলের ছবি" : "Dark, blurry photo of the same mole")}
                      zoom={c.good ? 1.5 : 1.15}
                      focus={c.good ? "50% 48%" : "42% 56%"}
                      className="aspect-square w-full rounded-2xl"
                      imgClassName={cn(!c.good && "blur-[5px] brightness-[0.5] saturate-[0.7] sepia-[0.25]")}
                    />
                    {c.good ? (
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                        <div className="absolute inset-[22%] rounded-[22%] shadow-[0_0_0_9999px_rgba(6,20,45,0.22)]" />
                        <span className="absolute left-[22%] top-[22%] h-[14%] w-[14%] rounded-tl-[40%] border-l-[2.5px] border-t-[2.5px] border-[#facc15]" />
                        <span className="absolute right-[22%] top-[22%] h-[14%] w-[14%] rounded-tr-[40%] border-r-[2.5px] border-t-[2.5px] border-[#facc15]" />
                        <span className="absolute bottom-[22%] left-[22%] h-[14%] w-[14%] rounded-bl-[40%] border-b-[2.5px] border-l-[2.5px] border-[#facc15]" />
                        <span className="absolute bottom-[22%] right-[22%] h-[14%] w-[14%] rounded-br-[40%] border-b-[2.5px] border-r-[2.5px] border-[#facc15]" />
                        <span className="absolute left-1/2 top-1/2 h-[9%] w-px -translate-x-1/2 -translate-y-1/2 bg-[#facc15]/90" />
                        <span className="absolute left-1/2 top-1/2 h-px w-[9%] -translate-x-1/2 -translate-y-1/2 bg-[#facc15]/90" />
                        <span className="absolute bottom-2.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-[#fde68a] backdrop-blur-sm">
                          <Focus className="h-3 w-3" aria-hidden="true" />
                          {locale === "bn" ? "ফোকাস লক" : "Focus locked"}
                        </span>
                      </div>
                    ) : (
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(30%_26%_at_68%_30%,rgba(255,255,240,0.85),rgba(255,255,255,0.25)_45%,transparent_70%)]" />
                    )}
                    <span
                      className={cn(
                        "absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white",
                        c.good ? "bg-[#16a34a]" : "bg-[#dc2626]"
                      )}
                    >
                      {c.good ? <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> : <XCircle className="h-3 w-3" aria-hidden="true" />}
                      {c.label}
                    </span>
                  </div>
                  <p className="px-1 pb-1 text-[13px] font-medium text-[var(--ink-2)]">{c.note}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              {[
                { icon: Sun, t: locale === "bn" ? "দিনের আলো" : "Daylight" },
                { icon: Ruler, t: locale === "bn" ? "১০–১৫ সেমি" : "10–15 cm" },
                { icon: Focus, t: locale === "bn" ? "ট্যাপ-ফোকাস" : "Tap to focus" },
              ].map((x) => (
                <span key={x.t} className="flex flex-col items-center gap-1.5 rounded-2xl glass px-2 py-3 font-semibold text-[var(--ink-2)]">
                  <x.icon className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                  {x.t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Step 2: questions ───────────── */}
      <section id="step-2" className="section-y scroll-mt-16">
        <div className="page-wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="order-1 space-y-8 lg:order-2">
            <StepIntro n={2} label={L(STEP_COPY.s2.label)} title={L(STEP_COPY.s2.title)} sub={L(STEP_COPY.s2.sub)} />
            <ol className="space-y-4">
              {[
                {
                  t: { en: "Answer yes or no", bn: "হ্যাঁ বা না বলুন" },
                  d: { en: "Look at your spot and press “Yes” for each sign you can see.", bn: "দাগটি দেখে যে লক্ষণ মিলছে তাতে “হ্যাঁ” চাপুন।" },
                },
                {
                  t: { en: "Watch the advice change", bn: "পরামর্শ সাথে সাথে বদলায়" },
                  d: { en: "0–1 sign: keep watching. 2 signs: check soon. 3+ or a red flag: see a doctor.", bn: "০–১টি লক্ষণ: নজর রাখুন। ২টি: শিগগির দেখান। ৩+ বা জরুরি লক্ষণ: দ্রুত ডাক্তার।" },
                },
                {
                  t: { en: "Open “What to do next”", bn: "“এখন কী করবেন” খুলুন" },
                  d: { en: "It explains what your answers mean and the exact steps to take.", bn: "আপনার উত্তরের মানে আর ঠিক কী করতে হবে — ধাপে ধাপে বলে দেয়।" },
                },
              ].map((x, i) => (
                <li key={x.t.en} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint)] text-sm font-semibold text-[var(--primary)]">
                    {bn ? toBnDigits(i + 1) : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{L(x.t)}</span>
                    <span className="mt-0.5 block text-[15px] leading-relaxed text-[var(--ink-2)]">{L(x.d)}</span>
                  </span>
                </li>
              ))}
            </ol>
            <Link href="/learn/abcde" className={buttonVariants({ variant: "outline", size: "md" })}>
              {bn ? "ABCDE গাইড খুলুন" : "Open the ABCDE guide"}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="order-2 lg:order-1">
            <SafetyCheck />
          </div>
        </div>
      </section>

      {/* ───────────── Step 3: result ───────────── */}
      <section id="step-3" className="section-y relative scroll-mt-16 overflow-hidden border-y border-[var(--line)] bg-[var(--surface)]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(64,156,255,0.22),transparent)] blur-3xl" />
        <div className="page-wrap relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
          <div className="space-y-8">
            <StepIntro n={3} label={L(STEP_COPY.s3.label)} title={L(STEP_COPY.s3.title)} sub={L(STEP_COPY.s3.sub)} />

            {/* the four next steps, as one scale */}
            <ol className="relative space-y-2 rounded-[1.75rem] border border-[var(--line)] bg-[var(--bg)] p-2.5">
              <span aria-hidden="true" className="absolute bottom-8 left-[2.15rem] top-8 w-[3px] rounded-full bg-[linear-gradient(180deg,#16a34a,#f59e0b,#ef4444,#94a3b8)] opacity-60" />
              {LEVELS.map((lv, i) => {
                const active = i === 0;
                const tone = LEVEL_TONES[lv.level];
                return (
                  <li
                    key={lv.level}
                    className={cn(
                      "relative flex items-start gap-4 rounded-[1.25rem] p-3.5 transition-colors",
                      active ? "bg-[var(--surface)] shadow-[var(--shadow-soft)] ring-1 ring-[var(--line)]" : "hover:bg-[var(--surface)]/60"
                    )}
                  >
                    <span
                      className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ring-4 ring-[var(--bg)]"
                      style={{ background: tone.bg }}
                    >
                      <tone.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold tracking-tight" style={{ color: tone.ink }}>
                          {L(lv.title)}
                        </span>
                        {active && (
                          <span className="rounded-full bg-[var(--primary-tint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--primary)]">
                            {locale === "bn" ? "এই উদাহরণে" : "This example"}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-[var(--muted)]">{L(lv.desc)}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* AI report card */}
          <div className="relative">
            <div aria-hidden="true" className="absolute inset-6 -z-0 rounded-[2.5rem] bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl" />
            <div className="relative rounded-[2rem] bg-[linear-gradient(140deg,rgba(47,155,255,0.65),rgba(255,255,255,0.15)_45%,rgba(47,155,255,0.45))] p-px shadow-[var(--shadow-lift)]">
              <div className="overflow-hidden rounded-[calc(2rem-1px)] bg-[var(--surface)]">
                {/* header */}
                <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <BrandMark className="h-9 w-9 rounded-xl" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold tracking-tight">{locale === "bn" ? "এআই স্কিন রিপোর্ট" : "AI skin report"}</span>
                      <span className="block truncate text-xs text-[var(--muted)]">
                        {locale === "bn" ? "দাগ #০৪ · বাম বাহু · আজ" : "Lesion #04 · Left forearm · Today"}
                      </span>
                    </span>
                  </div>
                  <TriageStatusBadge level="monitor" labelOverride={tTriage("monitor")} />
                </div>

                <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  {/* photo with view switch */}
                  <div className="relative">
                    <SkinPhoto
                      src={SKIN_PHOTOS.nevusDermoscopic}
                      alt={locale === "bn" ? "ডার্মোস্কোপে তোলা একটি সাধারণ তিল" : "Dermoscopic photo of a common mole"}
                      zoom={1.25}
                      heatmap={heatmapOn}
                      className="aspect-square w-full rounded-[1.4rem]"
                    />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-[16%]">
                      <span className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-white/90" />
                      <span className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-white/90" />
                      <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-white/90" />
                      <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-white/90" />
                    </div>
                    <div className="absolute inset-x-3 bottom-3 grid grid-cols-2 rounded-full bg-black/45 p-1 text-[11px] font-semibold text-white backdrop-blur-md">
                      {[false, true].map((on) => (
                        <button
                          key={String(on)}
                          type="button"
                          onClick={() => setHeatmapOn(on)}
                          aria-pressed={heatmapOn === on}
                          className={cn(
                            "inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 transition-colors cursor-pointer",
                            heatmapOn === on ? "bg-white text-[#0f1b2d]" : "text-white/85 hover:text-white"
                          )}
                        >
                          {on && <Eye className="h-3 w-3" aria-hidden="true" />}
                          {on ? (locale === "bn" ? "এআই ফোকাস" : "AI focus") : locale === "bn" ? "আসল ছবি" : "Original"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* score */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <div className="relative h-24 w-24 shrink-0">
                        <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
                          <defs>
                            <linearGradient id="step3-ring" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#2f9bff" />
                              <stop offset="100%" stopColor="#0b5fc0" />
                            </linearGradient>
                          </defs>
                          <circle cx="40" cy="40" r="33" fill="none" className="stroke-[var(--primary-tint)]" strokeWidth="7" />
                          <circle cx="40" cy="40" r="33" fill="none" stroke="url(#step3-ring)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 33 * 0.87} ${2 * Math.PI * 33}`} />
                        </svg>
                        <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                          <span className="text-2xl font-semibold tracking-tight">{locale === "bn" ? "৮৭%" : "87%"}</span>
                          <span className="mt-1 text-[10px] text-[var(--muted)]">{locale === "bn" ? "মিল" : "match"}</span>
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{t("phonePossibleMatch")}</p>
                        <p className="text-xl font-semibold leading-tight tracking-tight">
                          {locale === "bn" ? LESION_CLASSES.nv.patientNameBn : LESION_CLASSES.nv.patientName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[var(--muted)]">{LESION_CLASSES.nv.technicalName}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      {[
                        { k: locale === "bn" ? "ব্যাস" : "Diameter", v: locale === "bn" ? "৪.২ মিমি" : "4.2 mm" },
                        { k: locale === "bn" ? "৯০ দিনে" : "90 days", v: locale === "bn" ? "+৩%" : "+3%" },
                        { k: locale === "bn" ? "ছবির মান" : "Quality", v: locale === "bn" ? "ভালো" : "Good" },
                      ].map((m) => (
                        <div key={m.k} className="rounded-2xl bg-[var(--surface-subtle)] px-2.5 py-2.5 text-center">
                          <span className="block text-[var(--muted)]">{m.k}</span>
                          <span className="text-sm font-semibold text-[var(--ink)]">{m.v}</span>
                        </div>
                      ))}
                    </div>
                    <p className="rounded-2xl bg-[linear-gradient(135deg,var(--primary-tint),transparent)] p-3 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      {t("phoneMonitorNote")}
                    </p>
                  </div>
                </div>

                {/* why */}
                <div className="border-t border-[var(--line)] px-5 py-4">
                  <button
                    type="button"
                    onClick={() => setWhyOpen((v) => !v)}
                    aria-expanded={whyOpen}
                    className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ListChecks className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                      {locale === "bn" ? "কেন এই ফলাফল?" : "Why this result?"}
                    </span>
                    <ChevronDown className={cn("h-4 w-4 text-[var(--muted)] transition-transform", whyOpen && "rotate-180")} aria-hidden="true" />
                  </button>
                  <div className={cn("grid transition-[grid-template-rows] duration-300", whyOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <div className="overflow-hidden">
                      <ul className="mt-3 space-y-2 text-[13px] text-[var(--ink-2)]">
                        {[t("whyRule1"), t("whyRule2"), t("whyRule3")].map((rule) => (
                          <li key={rule} className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-subtle)] px-3 py-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--risk-monitor)]" aria-hidden="true" />
                            <span>{rule.replace(/^[•\s]+/, "")}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Step 4: track ───────────── */}
      <section id="step-4" className="section-y relative scroll-mt-16 overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(64,156,255,0.18),transparent)] blur-3xl" />
        <div className="page-wrap relative">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <StepIntro n={4} label={L(STEP_COPY.s4.label)} title={L(STEP_COPY.s4.title)} sub={L(STEP_COPY.s4.sub)} />
            </div>
            <dl className="grid grid-cols-3 divide-x divide-[var(--line)] rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] py-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] lg:col-span-5">
              {[
                { v: bn ? "৩" : "3", k: bn ? "পিন করা দাগ" : "Spots pinned" },
                { v: bn ? "৯০ দিন" : "90 days", k: bn ? "তুলনার সময়" : "Compared over" },
                { v: bn ? "৩ মাস" : "3 months", k: bn ? "পরের রিমাইন্ডার" : "Next reminder" },
              ].map((x) => (
                <div key={x.k} className="px-4 text-center sm:px-5">
                  <dd className="text-xl font-semibold tracking-tight sm:text-2xl">{x.v}</dd>
                  <dt className="mt-1 text-[13px] text-[var(--muted)]">{x.k}</dt>
                </div>
              ))}
            </dl>
          </div>

          {/* one app panel: compare on the left, body map on the right */}
          <div className="mt-12 rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] p-2 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_40px_80px_-48px_rgba(11,58,143,0.4)] lg:mt-14">
            <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              {/* compare */}
              <div className="flex flex-col gap-4 rounded-[1.6rem] bg-[var(--bg)] p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <SkinPhoto src={SKIN_PHOTOS.nevusTracked} alt="" zoom={1.6} className="h-11 w-11 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold tracking-tight">{bodyPins[0].label}</p>
                    <p className="truncate text-[13px] text-[var(--muted)]">{bodyPins[0].region}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#fff4e0] px-3 py-1 text-xs font-semibold text-[#b37200] dark:bg-[#b37200]/20 dark:text-[#ffc44d]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {bn ? "+৬% বড়" : "+6% larger"}
                  </span>
                </div>

                <CompareSlider
                  className="aspect-[16/11] rounded-[1.25rem] border-0 shadow-none lg:aspect-auto lg:min-h-[24rem] lg:flex-1"
                  beforeLabel={bn ? "সেপ্টেম্বর ২০২৬" : "Sep 2026"}
                  afterLabel={bn ? "ডিসেম্বর ২০২৬" : "Dec 2026"}
                  beforeContent={
                    <SkinPhoto src={SKIN_PHOTOS.nevusTracked} alt={bn ? "সেপ্টেম্বরে তোলা তিলের ছবি" : "The mole photographed in September"} className="h-full w-full" />
                  }
                  afterContent={
                    <SkinPhoto src={SKIN_PHOTOS.nevusTracked} alt={bn ? "ডিসেম্বরে তোলা একই তিলের ছবি" : "The same mole photographed in December"} imgClassName="saturate-[1.15] contrast-[1.05]" className="h-full w-full" />
                  }
                />

                {/* what changed */}
                <dl className="grid grid-cols-3 gap-2">
                  {[
                    { k: bn ? "আকার" : "Size", v: bn ? "+৬%" : "+6%", tone: "#d98a00", bar: 0.6 },
                    { k: bn ? "রং" : "Colour", v: bn ? "সামান্য গাঢ়" : "Slightly darker", tone: "#d98a00", bar: 0.35 },
                    { k: bn ? "সীমানা" : "Border", v: bn ? "অপরিবর্তিত" : "Unchanged", tone: "#16a34a", bar: 0.08 },
                  ].map((m) => (
                    <div key={m.k} className="rounded-2xl bg-[var(--surface)] px-3.5 py-3 ring-1 ring-[var(--line)]">
                      <dt className="text-[13px] text-[var(--muted)]">{m.k}</dt>
                      <dd className="mt-0.5 truncate text-[15px] font-semibold tracking-tight" style={{ color: m.tone }}>
                        {m.v}
                      </dd>
                      <span aria-hidden="true" className="mt-2.5 block h-1 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                        <span className="block h-full rounded-full" style={{ width: `${Math.max(m.bar * 100, 8)}%`, background: m.tone }} />
                      </span>
                    </div>
                  ))}
                </dl>

                {/* check history */}
                <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] p-3 ring-1 ring-[var(--line)]">
                  <span className="hidden shrink-0 text-[13px] font-medium text-[var(--muted)] sm:block">{bn ? "পরীক্ষার ইতিহাস" : "Check history"}</span>
                  <ol className="flex flex-1 items-center justify-between gap-2 sm:justify-end sm:gap-3">
                    {(bn ? ["সেপ্ট", "অক্টো", "নভে", "ডিসে"] : ["Sep", "Oct", "Nov", "Dec"]).map((m, i) => {
                      const compared = i === 0 || i === 3;
                      return (
                        <li key={m} className="flex flex-col items-center gap-1">
                          <SkinPhoto
                            src={SKIN_PHOTOS.nevusTracked}
                            alt=""
                            zoom={1.4 + i * 0.04}
                            className={cn("h-10 w-10 rounded-xl", compared ? "ring-2 ring-[var(--primary)] ring-offset-2 ring-offset-[var(--surface)]" : "opacity-60")}
                          />
                          <span className={cn("text-xs", compared ? "font-semibold text-[var(--primary)]" : "text-[var(--muted)]")}>{m}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {/* body map */}
              <div className="flex flex-col gap-4 rounded-[1.6rem] bg-[var(--bg)] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-semibold tracking-tight">{bn ? "বডি ম্যাপ" : "Body map"}</p>
                    <p className="text-[13px] text-[var(--muted)]">{bn ? "পিনে ট্যাপ করে দাগ বেছে নিন" : "Tap a pin to pick a spot"}</p>
                  </div>
                  <MapPin className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
                </div>
                <BodyMap
                  pins={bodyPins}
                  selectedPinId={selectedPin.id}
                  onSelectPin={setSelectedPin}
                  className="flex-1 rounded-[1.25rem] border-0 shadow-none ring-1 ring-[var(--line)]"
                />
                <ul className="grid grid-cols-1 gap-1.5">
                  {bodyPins.map((p) => {
                    const on = p.id === selectedPin.id;
                    const dot = p.level === "monitor" ? "#16a34a" : p.level === "check_soon" ? "#f59e0b" : p.level === "see_doctor" ? "#ef4444" : "#94a3b8";
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedPin(p)}
                          aria-pressed={on}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                            on ? "bg-[var(--surface)] shadow-[0_1px_2px_rgba(16,24,40,0.06)] ring-1 ring-[color-mix(in_srgb,var(--primary)_30%,var(--line))]" : "hover:bg-[var(--surface)]"
                          )}
                        >
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: dot }} />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.label}</span>
                          <span className="hidden shrink-0 text-[13px] text-[var(--muted)] sm:inline">{p.region}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Step 5: share ───────────── */}
      <section id="step-5" className="section-y relative scroll-mt-16 overflow-hidden border-t border-[var(--line)] bg-[var(--surface)]">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(64,156,255,0.2),transparent)] blur-3xl" />
        <div className="page-wrap relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="space-y-8">
            <StepIntro n={5} label={L(STEP_COPY.s5.label)} title={L(STEP_COPY.s5.title)} sub={L(STEP_COPY.s5.sub)} />
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SHARE_FACTS.map((f) => (
                <li key={f.title.en} className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-tint)] text-[var(--primary)]">
                    <f.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm font-semibold tracking-tight">{L(f.title)}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted)]">{L(f.sub)}</p>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/dermatologists" className={buttonVariants({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}>
                {locale === "bn" ? "বিশেষজ্ঞ খুঁজুন" : "Find a Dermatologist"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/privacy" className={buttonVariants({ variant: "outline", size: "lg", className: "w-full sm:w-auto" })}>
                {locale === "bn" ? "গোপনীয়তা কীভাবে কাজ করে" : "How Privacy Works"}
              </Link>
            </div>
          </div>

          {/* care team panel */}
          <div className="relative">
            <div aria-hidden="true" className="absolute inset-10 rounded-[2.5rem] bg-[radial-gradient(closest-side,var(--glow),transparent)] opacity-70 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(16,24,40,0.04),0_40px_80px_-44px_rgba(11,58,143,0.45)]">
              <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-5 py-5 sm:px-6">
                <div>
                  <p className="text-base font-semibold tracking-tight">{bn ? "আজ অনলাইনে বিশেষজ্ঞ" : "Specialists online today"}</p>
                  <p className="mt-0.5 text-sm text-[var(--muted)]">{bn ? "সবাই যাচাইকৃত চর্মরোগ বিশেষজ্ঞ" : "Every one a verified dermatologist"}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#e7f8ef] px-3 py-1.5 text-[13px] font-semibold text-[#0f8a5f] dark:bg-[#0f8a5f]/20 dark:text-[#4fd1a0]">
                  <span className="pulse-dot h-2 w-2 rounded-full bg-[#16a34a]" />
                  {bn ? "২ জন অনলাইনে" : "2 online"}
                </span>
              </div>

              <ul className="divide-y divide-[var(--line)]">
                {DERMATOLOGISTS.slice(0, 3).map((doc, i) => {
                  const bnDoc = DOCTOR_BN[doc.id];
                  const next = bn ? bnDoc?.next ?? doc.nextAvailable : doc.nextAvailable;
                  return (
                    <li key={doc.id}>
                      <Link
                        href={`/dermatologists/${doc.id}`}
                        className="group flex items-start gap-4 px-5 py-5 transition-colors hover:bg-[var(--surface-subtle)] sm:items-center sm:px-6"
                      >
                        <span className="relative shrink-0">
                          <DoctorAvatar id={doc.id} name={doc.name} className="h-14 w-14 rounded-2xl ring-1 ring-[var(--line)]" />
                          {i < 2 && <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-[#22c55e] ring-[3px] ring-[var(--surface)]" />}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-base font-semibold tracking-tight text-[var(--ink)]">{doc.name}</span>
                            {doc.verified && <BadgeCheck className="h-[18px] w-[18px] shrink-0 text-[var(--primary)]" aria-hidden="true" />}
                          </span>
                          <span className="mt-0.5 block truncate text-sm font-medium text-[var(--ink-2)]">{bn ? bnDoc?.specialty ?? doc.specialty : doc.specialty}</span>
                          <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[var(--muted)]">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                              {bn ? bnDoc?.district ?? doc.district : doc.district}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Award className="h-3.5 w-3.5" aria-hidden="true" />
                              {bn ? `${toBnDigits(doc.experienceYears)} বছরের অভিজ্ঞতা` : `${doc.experienceYears} years`}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                              {doc.languages.map((l) => (bn && l === "English" ? "ইংরেজি" : l)).join(", ")}
                            </span>
                          </span>
                          <span className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--primary)] sm:hidden">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {next}
                          </span>
                        </span>

                        <span className="hidden shrink-0 items-center gap-4 sm:flex">
                          <span className="text-right leading-tight">
                            <span className="block text-xs text-[var(--muted)]">{bn ? "পরের সময়" : "Next slot"}</span>
                            <span className="mt-1 block text-sm font-semibold text-[var(--ink)]">{next}</span>
                          </span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] text-[var(--ink)] transition-all group-hover:border-[var(--primary)] group-hover:bg-[var(--primary)] group-hover:text-white">
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* consent preview */}
              <div className="border-t border-[var(--line)] bg-[var(--surface-subtle)] px-5 py-5 sm:px-6">
                <div className="flex items-center justify-between gap-4 rounded-2xl bg-[var(--surface)] p-3.5 ring-1 ring-[var(--line)]">
                  <span className="flex min-w-0 items-center gap-3">
                    <SkinPhoto src={SKIN_PHOTOS.moleSmall} alt="" zoom={1.8} className="h-11 w-11 shrink-0 rounded-xl" />
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold tracking-tight">{bn ? "দাগ #০৪-এর রিপোর্ট শেয়ার" : "Share report for lesion #04"}</span>
                      <span className="block truncate text-[13px] text-[var(--muted)]">{bn ? "লিংকের মেয়াদ ৪৮ ঘণ্টা · যেকোনো সময় বন্ধ" : "Link expires in 48 h · revoke any time"}</span>
                    </span>
                  </span>
                  <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-[var(--primary)]">
                    <span className="absolute right-1 top-1 h-5 w-5 rounded-full bg-white shadow" />
                  </span>
                </div>
                <p className="mt-3.5 flex items-start gap-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  {t("limitsFooter")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Honest limits band ───────────── */}
      <section className="section-y">
        <div className="page-wrap">
          <div className="grid grid-cols-1 gap-12 overflow-hidden rounded-[2rem] bg-[var(--band)] bg-[radial-gradient(60%_70%_at_100%_0%,rgba(92,179,255,0.4),transparent_70%)] p-8 text-[var(--band-ink)] sm:p-12 lg:grid-cols-2 lg:gap-16 lg:p-16">
            <div className="space-y-6">
              <p className="eyebrow !text-[#8fd0ff]">{t("whyEyebrow")}</p>
              <h2 className="display-2">{t("whyTitle")}</h2>
              <p className="text-base leading-relaxed text-[var(--band-muted)] sm:text-lg">{t("whySub")}</p>
              <Link href="/about-ai" className={buttonVariants({ variant: "inverse", size: "lg", className: "w-full sm:w-auto" })}>
                {tCommon("aboutAi")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="space-y-4">
              <p className="eyebrow !text-[#ffc4a8]">{t("limitsEyebrow")}</p>
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {MODEL_CONFIG.knownLimitations[locale].map((item) => (
                  <li key={item} className="flex items-start gap-3 py-4 text-[15px] leading-relaxed text-[var(--band-ink)]/90">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#ffc4a8]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section className="section-y relative overflow-hidden !pt-6 sm:!pt-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-48 top-20 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(64,156,255,0.22),transparent)] blur-3xl" />
        <div className="page-wrap relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* left: intro + help card */}
          <div className="space-y-6 lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <PillBadge tag={null}>FAQ</PillBadge>
            <h2 className="display-2">
              <Highlight text={locale === "bn" ? "প্রথম স্ক্যানের আগে সাধারণ প্রশ্ন" : "Questions people ask before their first scan"} />
            </h2>
            <p className="lede">
              {locale === "bn"
                ? "নিরাপত্তা, প্রাইভেসি আর ফলাফল নিয়ে যা সবাই জানতে চান — সংক্ষেপে উত্তর।"
                : "Short answers on safety, privacy and results — the things everyone asks first."}
            </p>
            <div className="relative overflow-hidden rounded-[1.75rem] bg-[#071a3d] p-6 text-white">
              <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(closest-side,rgba(47,155,255,0.6),transparent)] blur-xl" />
              <div className="relative flex -space-x-2.5">
                {DERMATOLOGISTS.slice(0, 3).map((doc) => (
                  <DoctorAvatar key={doc.id} id={doc.id} name={doc.name} className="h-10 w-10 rounded-full ring-2 ring-[#071a3d]" />
                ))}
              </div>
              <p className="relative mt-4 text-lg font-semibold tracking-tight">
                {locale === "bn" ? "আরও প্রশ্ন আছে?" : "Still have a question?"}
              </p>
              <p className="relative mt-1 text-sm leading-relaxed text-[#b3c9ee]">
                {locale === "bn" ? "নিরাপত্তা, প্রাইভেসি, স্ক্যান আর ডাক্তার — সব প্রশ্নোত্তর এক পাতায়।" : "Safety, privacy, scans and doctors — every answer on one page."}
              </p>
              <div className="relative mt-5 flex flex-wrap gap-2">
                <Link href="/faq" className={buttonVariants({ variant: "inverse", size: "md" })}>
                  {locale === "bn" ? "সব প্রশ্ন দেখুন" : "See all answers"}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* right: accordion */}
          <div className="space-y-3 lg:col-span-7 lg:space-y-4">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q.en}
                  className={cn(
                    "rounded-[1.6rem] p-px transition-all duration-300",
                    open
                      ? "bg-[linear-gradient(140deg,rgba(47,155,255,0.7),rgba(47,155,255,0.12)_60%,rgba(47,155,255,0.45))] shadow-[0_24px_60px_-30px_var(--glow)]"
                      : "bg-[var(--line)] hover:bg-[var(--line-strong)]"
                  )}
                >
                  <div className={cn("rounded-[calc(1.6rem-1px)] px-5 sm:px-6", open ? "bg-[linear-gradient(180deg,var(--surface),var(--surface-raised))]" : "bg-[var(--surface)]")}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      aria-expanded={open}
                      className="flex w-full items-center gap-4 py-5 text-left cursor-pointer"
                    >
                      <span
                        className={cn(
                          "font-mono text-xs font-semibold tabular-nums transition-colors",
                          open ? "text-[var(--primary)]" : "text-[var(--muted)]"
                        )}
                      >
                        {locale === "bn" ? `০${"১২৩৪৫৬৭৮৯"[idx]}` : `0${idx + 1}`}
                      </span>
                      <span className="flex-1 text-base font-semibold tracking-tight sm:text-lg">{item.q[locale]}</span>
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300",
                          open
                            ? "rotate-180 bg-[linear-gradient(140deg,var(--primary-bright),var(--primary))] text-white shadow-[0_8px_20px_-8px_var(--glow)]"
                            : "bg-[var(--primary-tint)] text-[var(--primary)]"
                        )}
                      >
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                    <div className={cn("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                      <div className="overflow-hidden">
                        <p className="pb-6 pl-9 text-[15px] leading-relaxed text-[var(--muted)]">{item.a[locale]}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────── Reviews (after the FAQ) ───────────── */}
      <ReviewsSection />

      {/* ───────────── Contact CTA (after the reviews) ───────────── */}
      <ContactCta />
    </div>
  );
}
