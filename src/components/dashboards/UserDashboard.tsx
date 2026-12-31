"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  Camera,
  CheckCircle2,
  ChevronRight,
  History,
  ImagePlus,
  LayoutDashboard,
  Loader2,
  Ruler,
  Sun,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/components/DashboardShell";
import { LesionPreview } from "@/components/LesionPreview";
import { BodyMap, type BodyMapPin, type BodySide } from "@/components/ui/body-map";
import { usePlatform } from "@/state/PlatformContext";
import { LESION_CLASS_INFO } from "@/mocks/mock-data";
import { readPhoto } from "@/lib/photo";
import { cn } from "@/lib/utils";
import type { CaseStatus, LesionCase, LesionClassCode } from "@/types/lesion";
import {
  DEMO_TODAY,
  Initials,
  Meter,
  Panel,
  Pill,
  RISK_TONE,
  Segmented,
  StatusPill,
  abcdeFlags,
  addDays,
  btn,
  daysBetween,
  fieldClass,
  focusRing,
  patientAdvice,
  useVocab,
} from "./kit";

const PATIENT = { id: "USR-101", name: "Elena Rostova", first: "Elena", age: 42 };
const DOCTOR = "Dr. Aris Thorne, MD";

const BODY_LOCATIONS = ["Upper Left Back", "Right Cheek", "Left Forearm", "Right Shoulder", "Lower Leg", "Chest / Torso", "Scalp / Neck"];

/** Where each named body location sits on the body map. */
const PIN_SPOT: Record<string, { x: number; y: number; side: BodySide }> = {
  "Upper Left Back": { x: 42, y: 27, side: "back" },
  "Right Cheek": { x: 46, y: 8, side: "front" },
  "Left Forearm": { x: 79, y: 42, side: "front" },
  "Right Shoulder": { x: 61, y: 20, side: "back" },
  Forehead: { x: 50, y: 5, side: "front" },
  "Lower Leg": { x: 42, y: 82, side: "front" },
  "Chest / Torso": { x: 50, y: 28, side: "front" },
  "Scalp / Neck": { x: 50, y: 9, side: "back" },
};

const SYMPTOMS: { en: string; bn: string }[] = [
  { en: "Evolving shape", bn: "আকার বদলাচ্ছে" },
  { en: "Color change", bn: "রং বদলাচ্ছে" },
  { en: "Itching", bn: "চুলকানি" },
  { en: "Bleeding / oozing", bn: "রক্ত / রস পড়ছে" },
  { en: "Scaly surface", bn: "খসখসে ত্বক" },
];

interface SamplePreset {
  id: string;
  en: string;
  bn: string;
  predictedClass: LesionClassCode;
  confidence: number;
  seed: number;
  imageUrl: string;
  diameterMm: number;
  evolving: boolean;
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "preset-nv",
    en: "Even tan mole",
    bn: "সমান বাদামি তিল",
    predictedClass: "nv",
    confidence: 91.8,
    seed: 11,
    imageUrl: "/images/lesions/ISIC_0000211.webp",
    diameterMm: 3.5,
    evolving: false,
  },
  {
    id: "preset-akiec",
    en: "Rough sun spot",
    bn: "রোদে পোড়া খসখসে দাগ",
    predictedClass: "akiec",
    confidence: 76.4,
    seed: 14,
    imageUrl: "/images/lesions/ISIC_0011650.webp",
    diameterMm: 5.8,
    evolving: false,
  },
  {
    id: "preset-mel",
    en: "Uneven dark spot",
    bn: "অসমান কালো দাগ",
    predictedClass: "mel",
    confidence: 83.2,
    seed: 19,
    imageUrl: "/images/lesions/ISIC_0000167.webp",
    diameterMm: 8.1,
    evolving: true,
  },
];

const ABCDE = [
  { key: "A", en: "Asymmetry", bn: "অসমতা", descEn: "One half doesn't match the other.", descBn: "দাগের এক অর্ধেক অন্য অর্ধেকের মতো নয়।" },
  { key: "B", en: "Border", bn: "কিনারা", descEn: "Edges are ragged, notched or blurred.", descBn: "কিনারা এবড়োখেবড়ো, খাঁজকাটা বা ঝাপসা।" },
  {
    key: "C",
    en: "Colour",
    bn: "রং",
    descEn: "More than one shade: brown, black, red, white or blue.",
    descBn: "একাধিক রং: বাদামি, কালো, লাল, সাদা বা নীল।",
  },
  {
    key: "D",
    en: "Diameter",
    bn: "ব্যাস",
    descEn: "Wider than 6 mm, about a pencil eraser.",
    descBn: "৬ মিমি-র বেশি চওড়া, পেনসিলের রাবারের মতো।",
  },
  {
    key: "E",
    en: "Evolving",
    bn: "পরিবর্তন",
    descEn: "Changing in size, shape or colour, or starts to itch or bleed.",
    descBn: "আকার, গঠন বা রং বদলাচ্ছে, বা চুলকায় বা রক্ত পড়ে।",
  },
] as const;

type Tab = "overview" | "scan" | "history" | "guide";

export function UserDashboard() {
  const { cases, addLesionCase, modelMetrics } = usePlatform();
  const v = useVocab();
  const { tx, bn } = v;

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [statusFilter, setStatusFilter] = useState<"all" | CaseStatus>("all");

  const [bodyLocation, setBodyLocation] = useState(BODY_LOCATIONS[0]);
  const [diameterMm, setDiameterMm] = useState("3.5");
  const [evolving, setEvolving] = useState(false);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | undefined>(undefined);
  const [preset, setPreset] = useState<SamplePreset>(SAMPLE_PRESETS[0]);
  const [photoError, setPhotoError] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [justSentId, setJustSentId] = useState<string | null>(null);

  const myCases = useMemo(
    () => cases.filter((c) => c.patientId === PATIENT.id).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)),
    [cases],
  );
  const [selectedId, setSelectedId] = useState<string>(myCases[0]?.id ?? "");
  const selected = myCases.find((c) => c.id === selectedId) ?? myCases[0];

  const attention = myCases
    .filter((c) => c.status === "awaiting_review" || c.status === "follow_up_required")
    .sort(
      (a, b) => ["critical", "high", "moderate", "low"].indexOf(a.riskLevel) - ["critical", "high", "moderate", "low"].indexOf(b.riskLevel),
    );

  const filtered = statusFilter === "all" ? myCases : myCases.filter((c) => c.status === statusFilter);

  const lastScan = myCases[0]?.uploadedAt ?? DEMO_TODAY;
  const nextSelfCheck = addDays(lastScan, 30);
  const daysToSelfCheck = daysBetween(DEMO_TODAY, `${nextSelfCheck} 10:00`);
  const yearlyCase = myCases.find((c) => c.doctorNotes?.toLowerCase().includes("12-month"));

  const pins: BodyMapPin[] = myCases
    // one pin per body site: the newest scan
    .filter((c, i) => PIN_SPOT[c.bodyLocation] && myCases.findIndex((x) => x.bodyLocation === c.bodyLocation) === i)
    .map((c) => ({
      id: c.id,
      label: v.read(c),
      region: v.loc(c.bodyLocation),
      ...PIN_SPOT[c.bodyLocation],
      level: patientAdvice(c).level,
    }));
  const mapSide = (selected && PIN_SPOT[selected.bodyLocation]?.side) || "back";

  const navItems: NavItem[] = [
    { id: "overview", label: tx("Overview", "সারসংক্ষেপ"), icon: <LayoutDashboard /> },
    { id: "scan", label: tx("New scan", "নতুন স্ক্যান"), icon: <Camera /> },
    { id: "history", label: tx("My spots", "আমার দাগগুলো"), icon: <History />, badge: v.d(myCases.length) },
    { id: "guide", label: tx("ABCDE self-check", "ABCDE নিজে যাচাই"), icon: <BookOpen /> },
  ];

  const openCase = (id: string) => {
    setSelectedId(id);
    setActiveTab("overview");
    requestAnimationFrame(() => document.getElementById("scan-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const toggleSymptom = (s: string) => setSymptoms((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Clear the input so the same file can be chosen again after picking a
    // sample (which clears the preview) or after a rejected file.
    e.target.value = "";
    if (!file) return;
    try {
      setUploadedPreviewUrl(await readPhoto(file));
      setPhotoError(false);
    } catch {
      setPhotoError(true);
    }
  };

  const handleRunScreening = (e: React.FormEvent) => {
    e.preventDefault();
    setIsScanning(true);

    const parsedDiameter = Math.max(1, Number.parseFloat(diameterMm) || 4);
    const primaryCode: LesionClassCode =
      evolving && parsedDiameter >= 6.5 && preset.predictedClass === "nv" ? "mel" : preset.predictedClass;
    const info = LESION_CLASS_INFO[primaryCode];
    const confidence = primaryCode === "mel" ? Math.max(preset.confidence, modelMetrics.highRiskThreshold + 28) : preset.confidence;
    const remaining = Math.max(1, 100 - confidence);
    const secondProb = Number((remaining * 0.65).toFixed(1));
    const thirdProb = Number((remaining - secondProb).toFixed(1));
    const secondaryCode: LesionClassCode = primaryCode === "nv" ? "bkl" : "nv";
    const tertiaryCode: LesionClassCode = primaryCode === "akiec" ? "bcc" : "df";

    const newId = `CASE-${2042 + cases.length}`;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const uploadedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const suspicious = primaryCode === "mel" || primaryCode === "bcc";

    const base = {
      id: newId,
      patientId: PATIENT.id,
      patientName: PATIENT.name,
      patientAge: PATIENT.age,
      bodyLocation,
      uploadedAt,
      lesionVisualSeed: preset.seed + cases.length,
      status: "awaiting_review" as const,
      assignedDoctorId: "DOC-201",
      assignedDoctorName: DOCTOR,
    };

    // No AI looks at uploaded photos, so an upload must never inherit a sample's result.
    // Risk comes from the patient's own answers and is never "low".
    const worrying = evolving || parsedDiameter > 6 || symptoms.some((s) => s !== "Itching" && s !== "Scaly surface");
    const uploadedCase: LesionCase = {
      ...base,
      notAnalysed: true,
      imageUrl: uploadedPreviewUrl,
      primaryClass: "nv",
      primaryLabel: "Not analysed",
      confidenceScore: 0,
      differentials: [],
      riskLevel: worrying ? "high" : "moderate",
      symptoms: symptoms.length ? symptoms : ["No symptoms"],
      abcde: { asymmetry: "Not assessed", border: "Not assessed", color: "Not assessed", diameterMm: parsedDiameter, evolving },
      modelVersion: "none",
    };

    const sampleCase: LesionCase = {
      ...base,
      imageUrl: preset.imageUrl,
      primaryClass: primaryCode,
      primaryLabel: info.name,
      confidenceScore: Number(confidence.toFixed(1)),
      differentials: [
        { code: primaryCode, label: info.name, probability: Number(confidence.toFixed(1)) },
        { code: secondaryCode, label: LESION_CLASS_INFO[secondaryCode].name, probability: secondProb },
        { code: tertiaryCode, label: LESION_CLASS_INFO[tertiaryCode].name, probability: thirdProb },
      ],
      riskLevel: info.defaultRisk,
      symptoms: symptoms.length ? symptoms : ["No symptoms"],
      abcde: {
        asymmetry: suspicious ? "Asymmetric" : "Symmetric",
        border: suspicious ? "Irregular / Notched" : "Regular",
        color: primaryCode === "mel" ? "Multicolored / Dark" : primaryCode === "akiec" ? "Two-Tone" : "Uniform Tan/Brown",
        diameterMm: parsedDiameter,
        evolving,
      },
      modelVersion: "DermaNet-v2.4",
    };

    setTimeout(() => {
      addLesionCase(uploadedPreviewUrl ? uploadedCase : sampleCase);
      setUploadedPreviewUrl(undefined);
      setJustSentId(newId);
      setSelectedId(newId);
      setIsScanning(false);
      setActiveTab("overview");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 650);
  };

  /* ---------------- overview ---------------- */

  const summary =
    attention.length === 0
      ? tx("All your spots have been reviewed. Nothing needs action right now.", "আপনার সব দাগ ডাক্তার দেখেছেন। এখন কিছু করার দরকার নেই।")
      : bn
        ? `${v.d(attention.length)}টি দাগে নজর দরকার। পরের মাসিক নিজে-যাচাই ${v.date(nextSelfCheck)}।`
        : `${attention.length} ${attention.length === 1 ? "spot needs" : "spots need"} your attention. Next monthly self-check: ${v.date(nextSelfCheck)}.`;

  const questions = myCases.filter((c) => c.infoRequests?.length && !c.infoRequests[c.infoRequests.length - 1].repliedAt);

  const overview = (
    <div className="space-y-6">
      {questions.map((c) => (
        <DoctorQuestion key={`${c.id}-${c.infoRequests?.length}`} c={c} />
      ))}
      {justSentId && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--primary-tint)] px-5 py-3.5">
          <p className="flex items-center gap-2 text-sm font-medium text-[var(--ink)]">
            <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" />
            {tx("Added to the demo doctor desk in this browser. No real doctor receives it.", "এই ব্রাউজারের ডেমো ডাক্তার ডেস্কে যোগ হয়েছে। কোনো আসল ডাক্তারের কাছে যায় না।")}
          </p>
          <button type="button" onClick={() => setJustSentId(null)} className={btn.ghost}>
            {tx("Dismiss", "বন্ধ করুন")}
          </button>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-7">
          {/* What needs attention */}
          <Panel
            title={tx("Needs your attention", "যেগুলোতে নজর দরকার")}
            description={tx("Spots waiting for a doctor or a clinic visit", "যেগুলো ডাক্তারের দেখা বা ক্লিনিক ভিজিটের অপেক্ষায়")}
          >
            {attention.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-subtle)] p-4 text-sm text-[var(--ink-2)]">
                <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-[#16a34a]" />
                {tx("You're all caught up. Keep up your monthly self-check.", "সব ঠিক আছে। মাসিক নিজে-যাচাই চালিয়ে যান।")}
              </div>
            ) : (
              <ul className="space-y-3">
                {attention.map((c, i) => {
                  const advice = patientAdvice(c);
                  const first = i === 0;
                  return (
                    <li key={c.id}>
                      <article
                        className={cn("flex gap-4 rounded-xl p-4", first ? "bg-[var(--surface-subtle)]" : "border border-[var(--line)]")}
                      >
                        <LesionPreview
                          imageUrl={c.imageUrl}
                          seed={c.lesionVisualSeed}
                          lesionClass={c.primaryClass}
                          className={cn("rounded-xl border-0", first ? "h-24 w-24 sm:h-28 sm:w-28" : "h-16 w-16")}
                        />
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Pill tone={advice.tone}>{bn ? advice.bn : advice.en}</Pill>
                            <StatusPill status={c.status} patient />
                          </div>
                          <h3 className="text-base font-semibold text-[var(--ink)]">{v.loc(c.bodyLocation)}</h3>
                          <p className="text-sm leading-relaxed text-[var(--ink-2)]">
                            {c.status === "follow_up_required"
                              ? c.doctorNotes
                              : tx(
                                  `Sent ${v.waited(c.uploadedAt)} ago. ${c.assignedDoctorName.replace(", MD", "")} is reviewing it. You'll get a message when it's signed off.`,
                                  `${v.waited(c.uploadedAt)} আগে পাঠানো হয়েছে। ডাক্তার এখন দেখছেন, শেষ হলে আপনাকে জানানো হবে।`,
                                )}
                          </p>
                          {first && advice.level === "see_doctor" && (
                            <p className="flex gap-2 text-[13px] leading-relaxed text-[var(--muted)]">
                              <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706]" />
                              {tx(
                                "If it bleeds, grows quickly or hurts before then, book a clinic visit. Don't wait for the app.",
                                "এর মধ্যে রক্ত পড়লে, দ্রুত বাড়লে বা ব্যথা হলে অ্যাপের অপেক্ষা না করে ক্লিনিকে যান।",
                              )}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => openCase(c.id)}
                            className={cn(btn.small, "-ml-3 text-[var(--primary)] hover:bg-[var(--primary-tint)]")}
                          >
                            {tx("See the result", "ফলাফল দেখুন")}
                            <ChevronRight aria-hidden="true" className="h-4 w-4" />
                          </button>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-5 flex flex-col gap-3 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[var(--ink-2)]">{tx("Noticed a new or changing spot?", "নতুন বা বদলে যাওয়া দাগ দেখেছেন?")}</p>
              <button type="button" onClick={() => setActiveTab("scan")} className={btn.primary}>
                <Camera aria-hidden="true" className="h-4 w-4" />
                {tx("Scan a spot", "দাগ স্ক্যান করুন")}
              </button>
            </div>
          </Panel>
          {/* Recent scans */}
          <Panel
            title={tx("Recent scans", "সাম্প্রতিক স্ক্যান")}
            description={tx("Your latest photos and what came back", "আপনার শেষ ছবিগুলো ও তার ফলাফল")}
            action={
              <button type="button" onClick={() => setActiveTab("history")} className={btn.ghost}>
                {tx("All spots", "সব দাগ")}
                <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </button>
            }
            bodyClassName="px-2 pb-2 sm:px-3"
          >
            <ul className="divide-y divide-[var(--line)]">
              {myCases.slice(0, 4).map((c) => {
                const advice = patientAdvice(c);
                const active = c.id === selected?.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(c.id)}
                      aria-pressed={active}
                      className={cn(
                        "flex w-full items-center gap-3.5 rounded-xl px-3 py-3 text-left transition-colors duration-150",
                        focusRing,
                        active ? "bg-[var(--primary-tint)]" : "hover:bg-[var(--surface-subtle)]",
                      )}
                    >
                      <LesionPreview
                        imageUrl={c.imageUrl}
                        seed={c.lesionVisualSeed}
                        lesionClass={c.primaryClass}
                        className="h-12 w-12 rounded-lg border-0"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[var(--ink)]">{v.loc(c.bodyLocation)}</span>
                        <span className="block truncate text-[13px] text-[var(--muted)]">
                          {v.date(c.uploadedAt)} · {bn ? advice.bn : advice.en}
                        </span>
                      </span>
                      <span className="hidden sm:block">
                        <StatusPill status={c.status} patient />
                      </span>
                      <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>

          {/* Selected scan */}
          {selected && (
            <Panel
              id="scan-detail"
              className="scroll-mt-24"
              title={v.loc(selected.bodyLocation)}
              description={tx(`Photographed ${v.date(selected.uploadedAt, true)}`, `ছবি তোলা ${v.date(selected.uploadedAt, true)}`)}
              action={<StatusPill status={selected.status} patient />}
            >
              <ScanDetail c={selected} />
            </Panel>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-5">
          {/* Body map */}
          <Panel
            title={tx("Where your spots are", "দাগগুলো কোথায়")}
            description={tx("Tap a dot to see that spot's result", "ফলাফল দেখতে বিন্দুতে চাপুন")}
          >
            <BodyMap
              key={mapSide}
              initialSide={mapSide}
              pins={pins}
              selectedPinId={selected?.id}
              onSelectPin={(pin) => openCase(pin.id)}
              className="border-0 bg-transparent p-0 shadow-none"
            />
          </Panel>
          {/* Routine */}
          <Panel
            title={tx("Your routine", "আপনার রুটিন")}
            description={tx("Small habits that catch changes early", "ছোট অভ্যাস যা পরিবর্তন আগেভাগে ধরে")}
          >
            <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-3 xl:grid-cols-1">
              <RoutineItem
                icon={<CalendarClock />}
                title={tx("Monthly self-check", "মাসিক নিজে-যাচাই")}
                when={
                  daysToSelfCheck <= 0
                    ? tx("Due today", "আজই করুন")
                    : tx(
                        `In ${daysToSelfCheck} days · ${v.date(nextSelfCheck)}`,
                        `${v.d(daysToSelfCheck)} দিন পর · ${v.date(nextSelfCheck)}`,
                      )
                }
                action={
                  <button
                    type="button"
                    onClick={() => setActiveTab("guide")}
                    className={cn(btn.small, "-ml-3 text-[var(--primary)] hover:bg-[var(--primary-tint)]")}
                  >
                    {tx("How to check", "কীভাবে দেখবেন")}
                  </button>
                }
              />
              <RoutineItem
                icon={<Camera />}
                title={tx("Re-photograph tracked spots", "চিহ্নিত দাগের আবার ছবি")}
                when={tx("Same light and distance, so changes are easy to compare", "একই আলো ও দূরত্বে, যাতে পরিবর্তন তুলনা করা সহজ হয়")}
              />
              <RoutineItem
                icon={<Sun />}
                title={yearlyCase ? tx("Yearly skin check", "বার্ষিক ত্বক পরীক্ষা") : tx("Daily sun protection", "প্রতিদিন রোদ থেকে সুরক্ষা")}
                when={
                  yearlyCase?.reviewedAt
                    ? tx(
                        `Advised by your doctor · due ${v.date(addDays(yearlyCase.reviewedAt, 365), true)}`,
                        `ডাক্তারের পরামর্শ · ${v.date(addDays(yearlyCase.reviewedAt, 365), true)}`,
                      )
                    : tx("SPF 30+ on exposed skin, even on cloudy days", "খোলা ত্বকে SPF ৩০+, মেঘলা দিনেও")
                }
              />
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );

  /* ---------------- new scan ---------------- */

  const scan = (
    <form onSubmit={handleRunScreening} className="grid gap-6 xl:grid-cols-12">
      <Panel
        className="xl:col-span-7"
        title={tx("1. Add a photo", "১. ছবি যোগ করুন")}
        description={tx("Upload your own, or try one of the sample spots", "নিজের ছবি দিন, অথবা নমুনা দাগ দিয়ে চেষ্টা করুন")}
      >
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <label
            className={cn(
              "flex min-h-44 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--line-strong)] bg-[var(--surface-subtle)] px-4 py-6 text-center transition-colors duration-150 hover:border-[var(--primary)] focus-within:border-[var(--primary)]",
            )}
          >
            <ImagePlus aria-hidden="true" className="h-6 w-6 text-[var(--primary)]" />
            <span className="text-sm font-semibold text-[var(--ink)]">{tx("Choose a photo", "ছবি বাছুন")}</span>
            <span className="text-[13px] text-[var(--muted)]">{tx("JPG or PNG, spot in the centre", "JPG বা PNG, দাগ মাঝখানে")}</span>
            <span className="text-xs font-semibold text-[#a16207] dark:text-[#fcd34d]">
              {tx("Demo: not analysed by AI, and saved only in this browser", "ডেমো: AI বিশ্লেষণ করে না, শুধু এই ব্রাউজারে থাকে")}
            </span>
            {photoError && (
              <span role="alert" className="text-xs font-semibold text-[#b91c1c] dark:text-[#fca5a5]">
                {tx("That file couldn't be read as a photo. Try a JPG or PNG.", "ফাইলটি ছবি হিসেবে পড়া যায়নি। JPG বা PNG দিন।")}
              </span>
            )}
            <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
          </label>
          <figure className="flex flex-col items-center gap-2">
            <LesionPreview
              imageUrl={uploadedPreviewUrl ?? preset.imageUrl}
              seed={preset.seed}
              lesionClass={preset.predictedClass}
              showReticle
              className="h-44 w-44 rounded-xl border-0"
            />
            <figcaption className="text-xs text-[var(--muted)]">
              {uploadedPreviewUrl ? tx("Your photo", "আপনার ছবি") : bn ? preset.bn : preset.en}
            </figcaption>
          </figure>
        </div>

        <fieldset className="mt-5">
          <legend className="mb-2 text-[13px] font-medium text-[var(--ink-2)]">{tx("Or use a sample", "অথবা নমুনা ব্যবহার করুন")}</legend>
          <div className="grid grid-cols-3 gap-2">
            {SAMPLE_PRESETS.map((p) => {
              const active = preset.id === p.id && !uploadedPreviewUrl;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setUploadedPreviewUrl(undefined);
                    setPhotoError(false);
                    setPreset(p);
                    setDiameterMm(String(p.diameterMm));
                    setEvolving(p.evolving);
                  }}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-xl border p-2.5 text-center transition-colors duration-150",
                    focusRing,
                    active ? "border-[var(--primary)] bg-[var(--primary-tint)]" : "border-[var(--line)] hover:bg-[var(--surface-subtle)]",
                  )}
                >
                  <LesionPreview imageUrl={p.imageUrl} seed={p.seed} lesionClass={p.predictedClass} className="h-14 w-14 rounded-lg border-0" />
                  <span className="text-xs font-medium leading-snug text-[var(--ink)]">{bn ? p.bn : p.en}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-5 rounded-xl bg-[var(--surface-subtle)] p-4">
          <p className="text-[13px] font-semibold text-[var(--ink)]">{tx("For a clear result", "পরিষ্কার ফলাফলের জন্য")}</p>
          <ul className="mt-2 grid gap-1.5 text-[13px] text-[var(--ink-2)] sm:grid-cols-2">
            {[
              tx("Bright, even daylight", "উজ্জ্বল, সমান দিনের আলো"),
              tx("Spot in focus, filling a third of the frame", "দাগ ফোকাসে, ফ্রেমের তিন ভাগের এক ভাগ জুড়ে"),
              tx("No filters or zoom", "কোনো ফিল্টার বা জুম নয়"),
              tx("A coin or ruler beside it helps with size", "পাশে কয়েন বা স্কেল রাখলে মাপ বোঝা যায়"),
            ].map((tip) => (
              <li key={tip} className="flex gap-2">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </Panel>

      <Panel
        className="xl:col-span-5"
        title={tx("2. Tell us about it", "২. দাগ সম্পর্কে বলুন")}
        description={tx("This helps your doctor read the photo", "এতে ডাক্তারের ছবি বুঝতে সুবিধা হয়")}
      >
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="body-location" className="text-[13px] font-medium text-[var(--ink-2)]">
                {tx("Where is it?", "কোথায়?")}
              </label>
              <select
                id="body-location"
                value={bodyLocation}
                onChange={(e) => setBodyLocation(e.target.value)}
                className={cn(fieldClass, "h-10")}
              >
                {BODY_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {v.loc(loc)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="diameter-mm" className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--ink-2)]">
                <Ruler aria-hidden="true" className="h-3.5 w-3.5" />
                {tx("Size across (mm)", "চওড়া (মিমি)")}
              </label>
              <input
                id="diameter-mm"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="1"
                max="40"
                value={diameterMm}
                onChange={(e) => setDiameterMm(e.target.value)}
                className={cn(fieldClass, "h-10 tabular-nums")}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--line)] p-3.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]">
            <input
              type="checkbox"
              checked={evolving}
              onChange={(e) => setEvolving(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
            />
            <span>
              <span className="block text-sm font-medium text-[var(--ink)]">{tx("It has changed recently", "সম্প্রতি বদলেছে")}</span>
              <span className="block text-[13px] text-[var(--muted)]">
                {tx("Bigger, darker or a different shape than before", "আগের চেয়ে বড়, গাঢ় বা আকার আলাদা")}
              </span>
            </span>
          </label>

          <fieldset>
            <legend className="mb-2 text-[13px] font-medium text-[var(--ink-2)]">
              {tx("Anything else? (optional)", "আর কিছু? (ঐচ্ছিক)")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {SYMPTOMS.map((s) => {
                const active = symptoms.includes(s.en);
                return (
                  <button
                    key={s.en}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSymptom(s.en)}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors duration-150",
                      focusRing,
                      active
                        ? "border-[var(--primary)] bg-[var(--primary-tint)] text-[var(--primary)]"
                        : "border-[var(--line-strong)] text-[var(--ink-2)] hover:bg-[var(--surface-subtle)]",
                    )}
                  >
                    {bn ? s.bn : s.en}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="space-y-3 border-t border-[var(--line)] pt-5">
            <button type="submit" disabled={isScanning} className={cn(btn.primary, "h-11 w-full")}>
              {isScanning ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Camera aria-hidden="true" className="h-4 w-4" />
              )}
              {isScanning ? tx("Checking the photo…", "ছবি দেখা হচ্ছে…") : tx("Check this spot", "দাগটি যাচাই করুন")}
            </button>
            <p className="text-center text-xs leading-relaxed text-[var(--muted)]">
              {tx(
                "Demo: this goes to the sample doctor desk in this browser, not to a real doctor.",
                "ডেমো: এটি এই ব্রাউজারের নমুনা ডাক্তার ডেস্কে যাবে, আসল ডাক্তারের কাছে নয়।",
              )}
            </p>
          </div>
        </div>
      </Panel>
    </form>
  );

  /* ---------------- history ---------------- */

  const history = (
    <Panel
      title={tx("My spots", "আমার দাগগুলো")}
      description={tx("Every photo you've sent and what your doctor said", "আপনার পাঠানো সব ছবি ও ডাক্তারের মতামত")}
      action={
        <Segmented
          label={tx("Filter by status", "অবস্থা অনুযায়ী দেখুন")}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: "all", label: tx("All", "সব") },
            { value: "awaiting_review", label: tx("With doctor", "ডাক্তারের কাছে") },
            { value: "reviewed", label: tx("Reviewed", "দেখা হয়েছে") },
            { value: "follow_up_required", label: tx("Clinic visit", "ক্লিনিক") },
          ]}
        />
      }
    >
      {filtered.length === 0 ? (
        <p className="rounded-xl bg-[var(--surface-subtle)] px-4 py-10 text-center text-sm text-[var(--muted)]">
          {tx("No spots with this status.", "এই অবস্থার কোনো দাগ নেই।")}
        </p>
      ) : (
        <ol className="relative space-y-4 before:absolute before:bottom-4 before:left-[7px] before:top-4 before:w-px before:bg-[var(--line-strong)]">
          {filtered.map((c) => {
            const advice = patientAdvice(c);
            return (
              <li key={c.id} className="relative pl-8">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-5 h-[15px] w-[15px] rounded-full border-[3px] border-[var(--surface)]",
                    `bg-current`,
                    toneColor(advice.tone),
                  )}
                />
                <article className="flex flex-col gap-4 rounded-xl border border-[var(--line)] p-4 sm:flex-row">
                  <LesionPreview
                    imageUrl={c.imageUrl}
                    seed={c.lesionVisualSeed}
                    lesionClass={c.primaryClass}
                    className="h-20 w-20 rounded-lg border-0"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[15px] font-semibold text-[var(--ink)]">{v.loc(c.bodyLocation)}</h3>
                      <time className="text-[13px] tabular-nums text-[var(--muted)]">{v.date(c.uploadedAt, true)}</time>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Pill tone={advice.tone}>{bn ? advice.bn : advice.en}</Pill>
                      <StatusPill status={c.status} patient />
                    </div>
                    <p className="text-[13px] text-[var(--ink-2)]">
                      {tx("Closest AI match", "AI-এর নিকটতম মিল")}: <strong className="font-semibold">{v.read(c)}</strong> ·{" "}
                      {v.d(c.abcde.diameterMm)} {tx("mm", "মিমি")}
                    </p>
                    {c.doctorNotes && (
                      <p className="rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        <span className="font-semibold text-[var(--ink)]">{c.assignedDoctorName.replace(", MD", "")}: </span>
                        {c.doctorNotes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => openCase(c.id)}
                    className={cn(btn.small, "self-start text-[var(--primary)] hover:bg-[var(--primary-tint)]")}
                  >
                    {tx("Details", "বিস্তারিত")}
                    <ChevronRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );

  /* ---------------- guide ---------------- */

  const guide = (
    <div className="grid gap-6 xl:grid-cols-12">
      <Panel
        className="xl:col-span-8"
        title={tx("Check your skin with ABCDE", "ABCDE দিয়ে ত্বক যাচাই করুন")}
        description={tx("Once a month, in good light, look for these five signs", "মাসে একবার, ভালো আলোয়, এই পাঁচটি লক্ষণ খুঁজুন")}
      >
        <dl className="divide-y divide-[var(--line)]">
          {ABCDE.map((item) => (
            <div key={item.key} className="flex gap-4 py-4 first:pt-0 last:pb-0">
              <dt className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-tint)] text-lg font-bold text-[var(--primary)]">
                {item.key}
              </dt>
              <dd className="min-w-0">
                <p className="text-[15px] font-semibold text-[var(--ink)]">{bn ? item.bn : item.en}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-[var(--ink-2)]">{bn ? item.descBn : item.descEn}</p>
              </dd>
            </div>
          ))}
        </dl>
      </Panel>
      <div className="space-y-6 xl:col-span-4">
        <Panel title={tx("If you notice one", "যদি কোনো লক্ষণ দেখেন")}>
          <p className="text-sm leading-relaxed text-[var(--ink-2)]">
            {tx(
              "Take a photo in the same spot and light, then scan it. Your doctor can compare it with earlier photos.",
              "একই জায়গা ও আলোয় ছবি তুলে স্ক্যান করুন। ডাক্তার আগের ছবির সঙ্গে তুলনা করতে পারবেন।",
            )}
          </p>
          <button type="button" onClick={() => setActiveTab("scan")} className={cn(btn.primary, "mt-4 w-full")}>
            <Camera aria-hidden="true" className="h-4 w-4" />
            {tx("Scan a spot", "দাগ স্ক্যান করুন")}
          </button>
        </Panel>
        <div role="note" className="flex gap-3 rounded-2xl bg-[#d97706]/10 p-5 text-sm leading-relaxed text-[#7c4a03] dark:text-[#fcd34d]">
          <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            {tx(
              "AI helps decide what to look at first. Only a doctor can diagnose skin cancer. Get seen in person for any spot that bleeds or changes fast.",
              "কোনটা আগে দেখা দরকার, AI তা ঠিক করতে সাহায্য করে। ত্বকের ক্যান্সার নির্ণয় শুধু ডাক্তারই করতে পারেন। রক্ত পড়া বা দ্রুত বদলানো দাগের জন্য সরাসরি দেখান।",
            )}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <DashboardShell
      role="user"
      userName={PATIENT.name}
      userSubtitle={tx(`Patient · ${PATIENT.id}`, `রোগী · ${PATIENT.id}`)}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
    >
      <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[28px]">
              {activeTab === "overview"
                ? tx(`Hi ${PATIENT.first}`, `হ্যালো, ${PATIENT.first}`)
                : activeTab === "scan"
                  ? tx("Check a new spot", "নতুন দাগ যাচাই")
                  : activeTab === "history"
                    ? tx("Your skin history", "আপনার ত্বকের ইতিহাস")
                    : tx("Monthly self-check", "মাসিক নিজে-যাচাই")}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              {activeTab === "overview"
                ? summary
                : activeTab === "scan"
                  ? tx(
                      "It takes about a minute. If a spot worries you, see a doctor in person.",
                      "এক মিনিটের মতো লাগে। দাগ নিয়ে চিন্তা থাকলে সরাসরি ডাক্তার দেখান।",
                    )
                  : activeTab === "history"
                    ? tx(
                        `${myCases.length} photos since ${v.date(myCases[myCases.length - 1]?.uploadedAt ?? DEMO_TODAY, true)}`,
                        `${v.date(myCases[myCases.length - 1]?.uploadedAt ?? DEMO_TODAY, true)} থেকে ${v.d(myCases.length)}টি ছবি`,
                      )
                    : tx("Five warning signs dermatologists look for", "চর্মরোগ বিশেষজ্ঞরা যে পাঁচটি লক্ষণ দেখেন")}
            </p>
          </div>
          {activeTab === "overview" && (
            <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] py-2 pl-2 pr-4">
              <Initials name={DOCTOR} />
              <div className="text-[13px] leading-tight">
                <p className="text-[var(--muted)]">{tx("Your dermatologist", "আপনার চর্মরোগ বিশেষজ্ঞ")}</p>
                <p className="font-semibold text-[var(--ink)]">{DOCTOR.replace(", MD", "")}</p>
              </div>
            </div>
          )}
        </header>

        {activeTab === "overview" && overview}
        {activeTab === "scan" && scan}
        {activeTab === "history" && history}
        {activeTab === "guide" && guide}
      </div>
    </DashboardShell>
  );
}

function toneColor(tone: keyof typeof RISK_TONE_COLOR) {
  return RISK_TONE_COLOR[tone];
}

const RISK_TONE_COLOR = {
  red: "text-[#dc2626]",
  orange: "text-[#ea580c]",
  amber: "text-[#d97706]",
  green: "text-[#16a34a]",
  blue: "text-[var(--primary)]",
  slate: "text-[var(--muted)]",
} as const;

function RoutineItem({ icon, title, when, action }: { icon: React.ReactNode; title: string; when: string; action?: React.ReactNode }) {
  return (
    <li className="flex gap-3.5">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-tint)] text-[var(--primary)] [&>svg]:h-5 [&>svg]:w-5"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[var(--ink)]">{title}</p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--muted)]">{when}</p>
        {action && <div className="mt-1">{action}</div>}
      </div>
    </li>
  );
}

/** A doctor's question, answered with text and an optional new photo. */
function DoctorQuestion({ c }: { c: LesionCase }) {
  const { replyToDoctor } = usePlatform();
  const v = useVocab();
  const { tx } = v;
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [photoError, setPhotoError] = useState(false);
  const question = c.infoRequests?.[c.infoRequests.length - 1];
  if (!question) return null;

  return (
    <form
      className="space-y-3 rounded-2xl border border-[var(--primary)] bg-[var(--primary-tint)] p-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) replyToDoctor(c.id, text.trim(), PATIENT.name, photo);
      }}
    >
      <h2 className="text-[15px] font-semibold text-[var(--ink)]">
        {tx(`Your doctor has a question about: ${v.loc(c.bodyLocation)}`, `ডাক্তার জানতে চান: ${v.loc(c.bodyLocation)}`)}
      </h2>
      <p className="text-sm text-[var(--ink)]">{question.message}</p>
      <textarea
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label={tx("Your answer", "আপনার উত্তর")}
        placeholder={tx("Your answer", "আপনার উত্তর")}
        className={cn(fieldClass, "py-2")}
      />
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={tx("Photo to send", "যে ছবি পাঠাবেন")} className="h-28 w-28 rounded-xl object-cover" />
      )}
      {photoError && (
        <p role="alert" className="text-sm text-[#b91c1c] dark:text-[#fca5a5]">
          {tx("That file couldn't be read as a photo.", "ফাইলটি ছবি হিসেবে পড়া যায়নি।")}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <label className={cn(btn.secondary, "cursor-pointer focus-within:outline-2 focus-within:outline-[var(--primary)]")}>
          <ImagePlus aria-hidden="true" className="h-4 w-4" />
          {tx("Add a new photo", "নতুন ছবি দিন")}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                setPhoto(await readPhoto(file));
                setPhotoError(false);
              } catch {
                setPhotoError(true);
              }
            }}
          />
        </label>
        <button type="submit" disabled={!text.trim()} className={btn.primary}>
          {tx("Send answer", "উত্তর পাঠান")}
        </button>
      </div>
    </form>
  );
}

function ScanDetail({ c }: { c: LesionCase }) {
  const v = useVocab();
  const { tx, bn } = v;
  const advice = patientAdvice(c);
  const flags = abcdeFlags(c);
  const flagged = (Object.keys(flags) as (keyof typeof flags)[]).filter((k) => flags[k]);

  return (
    <div className="grid gap-x-8 gap-y-6 lg:grid-cols-2">
      <div className="space-y-5">
        <div className="flex gap-4">
          <LesionPreview
            imageUrl={c.imageUrl}
            seed={c.lesionVisualSeed}
            lesionClass={c.primaryClass}
            showReticle
            className="h-28 w-28 rounded-xl border-0"
          />
          <div className="min-w-0 space-y-2">
            <Pill tone={advice.tone}>{bn ? advice.bn : advice.en}</Pill>
            <p className="text-[13px] text-[var(--muted)]">{tx("Closest AI match", "AI-এর নিকটতম মিল")}</p>
            <p className="text-base font-semibold leading-snug text-[var(--ink)]">{v.read(c)}</p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-[13px] font-medium text-[var(--ink-2)]">
            {c.notAnalysed
              ? tx("Only size and change were checked, from your answers", "শুধু আকার ও পরিবর্তন দেখা হয়েছে, আপনার উত্তর থেকে")
              : flagged.length === 0
              ? tx("No ABCDE warning signs", "ABCDE-এর কোনো সতর্ক লক্ষণ নেই")
              : tx(`${flagged.length} of 5 ABCDE warning signs`, `ABCDE-এর ৫টির মধ্যে ${v.d(flagged.length)}টি সতর্ক লক্ষণ`)}
          </p>
          <ul className="flex gap-1.5" aria-label="ABCDE">
            {(Object.keys(flags) as (keyof typeof flags)[]).map((k) => (
              <li
                key={k}
                title={k}
                className={cn(
                  "flex h-8 flex-1 items-center justify-center rounded-lg text-[13px] font-semibold",
                  flags[k] ? "bg-[#d97706]/12 text-[#a16207] dark:text-[#fcd34d]" : "bg-[var(--surface-subtle)] text-[var(--muted)]",
                )}
              >
                <span className="sr-only">{flags[k] === null ? tx("not checked: ", "যাচাই হয়নি: ") : flags[k] ? tx("warning: ", "সতর্কতা: ") : tx("normal: ", "স্বাভাবিক: ")}</span>
                {k}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="space-y-5">
        <div>
          <p className="mb-3 text-[13px] font-medium text-[var(--ink-2)]">{tx("How sure the AI is", "AI কতটা নিশ্চিত")}</p>
          <div className="space-y-3">
            {c.notAnalysed && (
              <p className="text-sm leading-relaxed text-[var(--ink-2)]">
                {tx("No AI looked at this photo, so there is no AI result to show.", "কোনো AI এই ছবি দেখেনি, তাই AI-এর কোনো ফল নেই।")}
              </p>
            )}
            {c.differentials.map((d, i) => (
              <Meter
                key={d.code}
                label={v.cls(d.code)}
                value={d.probability}
                valueText={`${v.n(d.probability, 1)}%`}
                tone={i === 0 ? RISK_TONE[c.riskLevel] : "slate"}
              />
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[var(--surface-subtle)] p-4">
          <div className="flex items-center gap-2.5">
            <Initials name={c.assignedDoctorName} className="h-8 w-8" />
            <p className="text-sm font-semibold text-[var(--ink)]">{c.assignedDoctorName.replace(", MD", "")}</p>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
            {c.doctorNotes ?? tx("Hasn't reviewed this yet. Their note will appear here.", "এখনও দেখেননি। ডাক্তারের মন্তব্য এখানে দেখা যাবে।")}
          </p>
        </div>

        <p className="text-xs leading-relaxed text-[var(--muted)]">
          {tx(
            "AI results help prioritise review. They are not a diagnosis.",
            "AI ফলাফল রিভিউ-এর অগ্রাধিকার ঠিক করতে সাহায্য করে। এটি রোগ নির্ণয় নয়।",
          )}
        </p>
      </div>
    </div>
  );
}

