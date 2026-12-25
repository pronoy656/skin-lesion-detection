"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crosshair,
  FileCheck2,
  Inbox,
  Search,
  ShieldAlert,
  Sparkles,
  ZoomIn,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/components/DashboardShell";
import { LesionPreview } from "@/components/LesionPreview";
import { usePlatform } from "@/context/PlatformContext";
import { LESION_CLASS_INFO } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import type { AiFeedback, CaseStatus, LesionCase, LesionClassCode, RiskLevel } from "@/types/lesion";
import {
  FINDING_TEXT,
  Meter,
  Panel,
  Pill,
  RISK_TONE,
  RiskPill,
  SYMPTOM_TEXT,
  Segmented,
  StatStrip,
  StatusPill,
  abcdeFlags,
  aiAgreed,
  btn,
  fieldClass,
  focusRing,
  useVocab,
} from "./kit";

const DOCTOR = { id: "DOC-201", name: "Dr. Aris Thorne", full: "Dr. Aris Thorne, MD", license: "MD-88412-CA" };

const RISK_ORDER: Record<RiskLevel, number> = { critical: 0, high: 1, moderate: 2, low: 3 };

const TEMPLATES: { id: string; en: string; bn: string; noteEn: string; noteBn: string; status: CaseStatus }[] = [
  {
    id: "biopsy",
    en: "Urgent biopsy",
    bn: "জরুরি বায়োপসি",
    noteEn: "Atypical pigment network and asymmetric border on dermoscopy. Recommend urgent excisional biopsy and a full-body skin exam.",
    noteBn: "ডার্মোস্কোপিতে অস্বাভাবিক পিগমেন্ট নেটওয়ার্ক ও অসম কিনারা দেখা গেছে। জরুরি এক্সিশনাল বায়োপসি ও পুরো শরীরের ত্বক পরীক্ষার পরামর্শ দিচ্ছি।",
    status: "follow_up_required",
  },
  {
    id: "clinic",
    en: "Clinic in 3 weeks",
    bn: "৩ সপ্তাহে ক্লিনিক",
    noteEn: "Sun-damage changes noted. Please book an in-clinic visit within 3 weeks for cryotherapy or a spot biopsy.",
    noteBn: "রোদে ক্ষতির লক্ষণ দেখা গেছে। ৩ সপ্তাহের মধ্যে ক্লিনিকে এসে ক্রায়োথেরাপি বা বায়োপসির জন্য দেখা করুন।",
    status: "follow_up_required",
  },
  {
    id: "benign",
    en: "Benign · yearly check",
    bn: "নিরীহ · বার্ষিক চেক",
    noteEn: "Symmetric structure with even pigment. Nothing suspicious; continue routine 12-month skin checks.",
    noteBn: "গঠন প্রতিসম ও রং সমান। সন্দেহজনক কিছু নেই; প্রতি ১২ মাসে নিয়মিত ত্বক পরীক্ষা চালিয়ে যান।",
    status: "reviewed",
  },
];

const AI_FEEDBACK: { value: AiFeedback; en: string; bn: string }[] = [
  { value: "agree", en: "Agree", bn: "একমত" },
  { value: "disagree", en: "Disagree", bn: "একমত নই" },
  { value: "uncertain", en: "Uncertain", bn: "নিশ্চিত নই" },
];

const EXTRA_DIAGNOSES = ["Confirmed Suspected Melanoma — Urgent Biopsy", "Benign compound nevus confirmed"];
const DIAGNOSIS_OPTIONS = new Set([...Object.values(LESION_CLASS_INFO).map((i) => i.name), ...EXTRA_DIAGNOSES]);

const ABCDE_ROWS = [
  { key: "A", en: "Asymmetry", bn: "অসমতা" },
  { key: "B", en: "Border", bn: "কিনারা" },
  { key: "C", en: "Colour", bn: "রং" },
  { key: "D", en: "Diameter", bn: "ব্যাস" },
  { key: "E", en: "Evolving", bn: "পরিবর্তন" },
] as const;

type Tab = "queue" | "completed";

/** Suggested outcome: urgent cases default to a clinic visit, never to routine care. */
function defaultOutcome(c?: LesionCase): CaseStatus {
  if (!c) return "reviewed";
  if (c.status === "follow_up_required") return "follow_up_required";
  if (c.status === "reviewed") return "reviewed";
  return c.riskLevel === "critical" || c.riskLevel === "high" ? "follow_up_required" : "reviewed";
}
type RiskFilter = "all" | RiskLevel;

export function DoctorDashboard() {
  const { cases: allCases, submitDoctorReview, modelMetrics } = usePlatform();
  const cases = useMemo(() => allCases.filter((c) => c.assignedDoctorId === DOCTOR.id), [allCases]);
  const v = useVocab();
  const { tx, bn } = v;

  const [activeTab, setActiveTab] = useState<Tab>("queue");
  const [query, setQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("all");
  const [showReticle, setShowReticle] = useState(true);
  const [zoom, setZoom] = useState(1);

  const sorted = useMemo(
    () =>
      [...cases].sort((a, b) => {
        const ap = a.status === "awaiting_review" ? 0 : 1;
        const bp = b.status === "awaiting_review" ? 0 : 1;
        if (ap !== bp) return ap - bp;
        if (ap === 0) return RISK_ORDER[a.riskLevel] - RISK_ORDER[b.riskLevel] || a.uploadedAt.localeCompare(b.uploadedAt);
        return (b.reviewedAt ?? "").localeCompare(a.reviewedAt ?? "");
      }),
    [cases],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter(
      (c) =>
        (riskFilter === "all" || c.riskLevel === riskFilter) &&
        (!q || [c.id, c.patientName, c.primaryLabel, c.bodyLocation].some((s) => s.toLowerCase().includes(q))),
    );
  }, [sorted, riskFilter, query]);

  const pending = sorted.filter((c) => c.status === "awaiting_review");
  const urgent = pending.filter((c) => c.riskLevel === "critical" || c.riskLevel === "high");
  const completed = sorted.filter((c) => c.status === "reviewed" || c.status === "follow_up_required");
  const rated = completed.filter((c) => aiAgreed(c) !== null).length;
  const agreed = completed.filter((c) => aiAgreed(c) === true).length;
  const oldest = [...pending].sort((a, b) => a.uploadedAt.localeCompare(b.uploadedAt))[0];

  const [selectedId, setSelectedId] = useState<string>(sorted[0]?.id ?? "");
  const selected = cases.find((c) => c.id === selectedId) ?? visible[0] ?? cases[0];

  // Never pre-filled from the AI: the doctor picks the diagnosis themselves.
  const [diagnosis, setDiagnosis] = useState(sorted[0]?.doctorDiagnosis ?? "");
  const [notes, setNotes] = useState(sorted[0]?.doctorNotes ?? "");
  const [feedback, setFeedback] = useState<AiFeedback | null>(sorted[0]?.aiFeedback ?? null);
  const [showErrors, setShowErrors] = useState(false);
  const [outcome, setOutcome] = useState<CaseStatus>(() => defaultOutcome(sorted[0]));
  const [signedId, setSignedId] = useState<string | null>(null);

  const selectCase = (id: string) => {
    const target = cases.find((c) => c.id === id);
    setSelectedId(id);
    setDiagnosis(target?.doctorDiagnosis ?? "");
    setNotes(target?.doctorNotes ?? "");
    setFeedback(target?.aiFeedback ?? null);
    setShowErrors(false);
    setOutcome(defaultOutcome(target));
    setSignedId(null);
    setZoom(1);
    setActiveTab("queue");
  };

  const history = selected
    ? allCases
        .filter((c) => c.patientId === selected.patientId && c.id !== selected.id)
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
    : [];

  const nextPending = pending.find((c) => c.id !== selected?.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (!diagnosis || !notes.trim() || !feedback) {
      setShowErrors(true);
      setSignedId(null);
      return;
    }
    submitDoctorReview(selected.id, {
      doctorDiagnosis: diagnosis,
      doctorNotes: notes.trim(),
      status: outcome,
      reviewerName: DOCTOR.full,
      aiFeedback: feedback,
    });
    setShowErrors(false);
    setSignedId(selected.id);
  };

  const navItems: NavItem[] = [
    {
      id: "queue",
      label: tx("Review queue", "রিভিউ কিউ"),
      icon: <Inbox />,
      badge: pending.length ? v.d(pending.length) : undefined,
      badgeTone: urgent.length ? "alert" : "neutral",
    },
    { id: "completed", label: tx("Signed off", "সাইন-অফ করা"), icon: <FileCheck2 />, badge: v.d(completed.length) },
  ];

  /* ---------------- queue list ---------------- */

  const renderQueueItem = (c: LesionCase) => {
    const active = c.id === selected?.id;
    const waiting = c.status === "awaiting_review";
    return (
      <li key={c.id}>
        <button
          type="button"
          onClick={() => selectCase(c.id)}
          aria-current={active ? "true" : undefined}
          className={cn(
            "flex w-full gap-3 rounded-xl border p-3 text-left transition-colors duration-150",
            focusRing,
            active ? "border-[var(--primary)] bg-[var(--primary-tint)]" : "border-transparent hover:bg-[var(--surface-subtle)]",
          )}
        >
          <LesionPreview
            imageUrl={c.imageUrl}
            seed={c.lesionVisualSeed}
            lesionClass={c.primaryClass}
            className="h-12 w-12 rounded-lg border-0"
          />
          <span className="min-w-0 flex-1 space-y-1">
            <span className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-[var(--ink)]">{c.patientName}</span>
              <RiskPill risk={c.riskLevel} />
            </span>
            <span className="block truncate text-[13px] text-[var(--ink-2)]">
              {v.cls(c.primaryClass)} · {v.n(c.confidenceScore, 0)}%
            </span>
            <span className="flex items-center gap-1.5 truncate text-xs text-[var(--muted)]">
              {waiting ? <Clock aria-hidden="true" className="h-3.5 w-3.5" /> : <Check aria-hidden="true" className="h-3.5 w-3.5" />}
              {waiting
                ? tx(
                    `Waiting ${v.waited(c.uploadedAt)} · ${v.loc(c.bodyLocation)}`,
                    `${v.waited(c.uploadedAt)} ধরে অপেক্ষা · ${v.loc(c.bodyLocation)}`,
                  )
                : tx(
                    `Signed ${v.date(c.reviewedAt ?? c.uploadedAt)} · ${v.loc(c.bodyLocation)}`,
                    `সাইন ${v.date(c.reviewedAt ?? c.uploadedAt)} · ${v.loc(c.bodyLocation)}`,
                  )}
            </span>
          </span>
        </button>
      </li>
    );
  };

  const visiblePending = visible.filter((c) => c.status === "awaiting_review");
  const visibleDone = visible.filter((c) => c.status !== "awaiting_review");

  const queuePanel = (
    <Panel
      className="xl:col-span-4"
      title={tx("Cases", "কেস")}
      description={tx("Waiting cases first, most urgent on top", "অপেক্ষমাণ কেস আগে, সবচেয়ে জরুরি সবার ওপরে")}
      bodyClassName="px-3 sm:px-4"
    >
      <div className="space-y-3 px-1">
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tx("Search patient, case or site", "রোগী, কেস বা জায়গা খুঁজুন")}
            aria-label={tx("Search cases", "কেস খুঁজুন")}
            className={cn(fieldClass, "h-10 pl-9")}
          />
        </div>
        <Segmented
          label={tx("Filter by risk", "ঝুঁকি অনুযায়ী")}
          value={riskFilter}
          onChange={setRiskFilter}
          className="w-full [&>button]:flex-1 [&>button]:justify-center"
          options={[
            { value: "all", label: tx("All", "সব") },
            { value: "critical", label: tx("Critical", "জরুরি") },
            { value: "high", label: tx("High", "উচ্চ") },
            { value: "moderate", label: tx("Mod.", "মাঝারি") },
            { value: "low", label: tx("Low", "কম") },
          ]}
        />
      </div>

      <div className="mt-4 max-h-[38rem] space-y-4 overflow-y-auto">
        {visible.length === 0 && (
          <p className="px-3 py-10 text-center text-sm text-[var(--muted)]">
            {tx("No cases match this filter.", "এই ফিল্টারে কোনো কেস নেই।")}
          </p>
        )}
        {visiblePending.length > 0 && (
          <div>
            <h3 className="px-3 pb-1.5 text-xs font-medium text-[var(--muted)]">
              {tx(`Waiting for you · ${visiblePending.length}`, `আপনার অপেক্ষায় · ${v.d(visiblePending.length)}`)}
            </h3>
            <ul className="space-y-1">{visiblePending.map(renderQueueItem)}</ul>
          </div>
        )}
        {visibleDone.length > 0 && (
          <div>
            <h3 className="px-3 pb-1.5 text-xs font-medium text-[var(--muted)]">
              {tx(`Already signed off · ${visibleDone.length}`, `সাইন-অফ হয়ে গেছে · ${v.d(visibleDone.length)}`)}
            </h3>
            <ul className="space-y-1">{visibleDone.map(renderQueueItem)}</ul>
          </div>
        )}
      </div>
    </Panel>
  );

  /* ---------------- case review ---------------- */

  const flags = selected ? abcdeFlags(selected) : null;
  const findingValue = (c: LesionCase, key: (typeof ABCDE_ROWS)[number]["key"]) => {
    const a = c.abcde;
    const t = (s: string) => (bn ? (FINDING_TEXT[s] ?? s) : s);
    if (key === "A") return t(a.asymmetry);
    if (key === "B") return t(a.border);
    if (key === "C") return t(a.color);
    if (key === "D") return `${v.n(a.diameterMm, 1)} ${tx("mm", "মিমি")}`;
    return a.evolving ? tx("Changing, per patient", "রোগী বলছেন বদলাচ্ছে") : tx("Stable", "স্থির");
  };

  const casePanel = selected ? (
    <section aria-labelledby="case-title" className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] xl:col-span-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-5 sm:px-6">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <RiskPill risk={selected.riskLevel} />
            <StatusPill status={selected.status} />
            <span className="font-mono text-xs text-[var(--muted)]">{selected.id}</span>
          </div>
          <h2 id="case-title" className="text-xl font-semibold tracking-[-0.01em] text-[var(--ink)]">
            {selected.patientName}
            <span className="ml-2 text-sm font-normal text-[var(--muted)]">
              {tx(`${selected.patientAge} yrs`, `${v.d(selected.patientAge)} বছর`)}
            </span>
          </h2>
          <p className="text-[13px] text-[var(--muted)]">
            {v.loc(selected.bodyLocation)} · {tx("received", "এসেছে")} {v.dateTime(selected.uploadedAt)}
            {selected.status === "awaiting_review" && (
              <span className="text-[var(--ink-2)]">
                {" "}
                · {tx(`waiting ${v.waited(selected.uploadedAt)}`, `${v.waited(selected.uploadedAt)} অপেক্ষা`)}
              </span>
            )}
          </p>
        </div>
        {modelMetrics.autoEscalateMelanoma &&
          selected.status === "awaiting_review" &&
          (selected.differentials.find((d) => d.code === "mel")?.probability ?? 0) >= modelMetrics.highRiskThreshold && (
            <p className="flex max-w-xs items-start gap-2 rounded-xl bg-[#dc2626]/10 px-3.5 py-2.5 text-[13px] leading-snug text-[#b91c1c] dark:text-[#fca5a5]">
              <ShieldAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              {tx(
                `Moved to the top: melanoma likelihood is above the ${modelMetrics.highRiskThreshold}% escalation threshold.`,
                `ওপরে আনা হয়েছে: মেলানোমার সম্ভাবনা ${v.d(modelMetrics.highRiskThreshold)}% সীমার বেশি।`,
              )}
            </p>
          )}
      </header>

      <div className="grid gap-6 px-5 py-6 sm:px-6 lg:grid-cols-2">
        {/* Image viewer */}
        <figure className="space-y-3">
          <div className="relative overflow-hidden rounded-xl bg-[var(--surface-subtle)]">
            <LesionPreview
              imageUrl={selected.imageUrl}
              seed={selected.lesionVisualSeed}
              lesionClass={selected.primaryClass}
              showReticle={showReticle}
              zoom={zoom}
              className="aspect-square h-auto w-full rounded-xl border-0"
            />
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
              <div
                className="inline-flex items-center gap-0.5 rounded-lg bg-[#071a3d]/70 p-1 text-white backdrop-blur-sm"
                role="group"
                aria-label={tx("Zoom", "জুম")}
              >
                <ZoomIn aria-hidden="true" className="mx-1.5 h-3.5 w-3.5 opacity-80" />
                {[1, 1.4, 1.8].map((z) => (
                  <button
                    key={z}
                    type="button"
                    aria-pressed={zoom === z}
                    onClick={() => setZoom(z)}
                    className={cn(
                      "rounded-md px-2 py-1 text-xs font-semibold tabular-nums transition-colors duration-150",
                      focusRing,
                      zoom === z ? "bg-white text-[#071a3d]" : "hover:bg-white/15",
                    )}
                  >
                    {v.d(z)}×
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-pressed={showReticle}
                onClick={() => setShowReticle((s) => !s)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold backdrop-blur-sm transition-colors duration-150",
                  focusRing,
                  showReticle ? "bg-white text-[#071a3d]" : "bg-[#071a3d]/70 text-white hover:bg-[#071a3d]/85",
                )}
              >
                <Crosshair aria-hidden="true" className="h-3.5 w-3.5" />
                {tx("Guide", "গাইড")}
              </button>
            </div>
          </div>
          <figcaption className="flex flex-wrap gap-1.5">
            {selected.symptoms.map((s) => (
              <span key={s} className="rounded-lg bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-2)]">
                {bn ? (SYMPTOM_TEXT[s] ?? s) : s}
              </span>
            ))}
            {selected.imageUrl?.startsWith("/images/lesions/") && (
              <span className="w-full text-xs text-[var(--muted)]">
                {tx("Sample photo: ISIC Archive (CC-0). Not this patient.", "নমুনা ছবি: ISIC Archive (CC-0)। এই রোগীর নয়।")}
              </span>
            )}
          </figcaption>
        </figure>

        {/* AI read + ABCDE */}
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-[var(--ink)]">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
              {tx(`AI differential · ${selected.modelVersion}`, `AI-এর সম্ভাব্য তালিকা · ${selected.modelVersion}`)}
            </h3>
            <div className="space-y-3">
              {selected.differentials.map((d, i) => (
                <Meter
                  key={d.code}
                  label={v.cls(d.code)}
                  value={d.probability}
                  valueText={`${v.n(d.probability, 1)}%`}
                  tone={i === 0 ? RISK_TONE[LESION_CLASS_INFO[d.code as LesionClassCode].defaultRisk] : "slate"}
                />
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-[13px] font-semibold text-[var(--ink)]">{tx("ABCDE assessment", "ABCDE মূল্যায়ন")}</h3>
            <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">
              {ABCDE_ROWS.map((row) => {
                const warn = flags?.[row.key];
                return (
                  <li key={row.key} className="flex items-center gap-3 px-3.5 py-2.5 text-[13px]">
                    <span className="w-4 font-bold text-[var(--muted)]">{row.key}</span>
                    <span className="w-24 shrink-0 text-[var(--muted)]">{bn ? row.bn : row.en}</span>
                    <span className={cn("min-w-0 flex-1 truncate font-medium", warn ? "text-[var(--ink)]" : "text-[var(--ink-2)]")}>
                      {findingValue(selected, row.key)}
                    </span>
                    {warn ? (
                      <AlertTriangle aria-label={tx("warning sign", "সতর্ক লক্ষণ")} className="h-4 w-4 shrink-0 text-[#d97706]" />
                    ) : (
                      <Check aria-label={tx("normal", "স্বাভাবিক")} className="h-4 w-4 shrink-0 text-[#16a34a]" />
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Patient history */}
      <div className="border-t border-[var(--line)] px-5 py-6 sm:px-6">
        <h3 className="mb-3 text-[15px] font-semibold text-[var(--ink)]">
          {tx(`Patient history · ${history.length}`, `রোগীর আগের স্ক্যান · ${v.d(history.length)}`)}
        </h3>
        {history.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">{tx("No other scans from this patient.", "এই রোগীর আর কোনো স্ক্যান নেই।")}</p>
        ) : (
          <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">
            {history.map((h) => (
              <li key={h.id} className="flex flex-wrap items-start gap-x-3 gap-y-2 px-3.5 py-3">
                <LesionPreview
                  imageUrl={h.imageUrl}
                  seed={h.lesionVisualSeed}
                  lesionClass={h.primaryClass}
                  className="h-12 w-12 shrink-0 rounded-lg border-0"
                />
                <div className="min-w-0 flex-1 basis-48 space-y-0.5">
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    {v.loc(h.bodyLocation)}
                    <span className="ml-2 text-xs font-normal text-[var(--muted)]">{v.date(h.uploadedAt, true)}</span>
                  </p>
                  <p className="text-[13px] text-[var(--ink-2)]">
                    {h.doctorDiagnosis ?? tx(`AI only: ${v.cls(h.primaryClass)}`, `শুধু AI: ${v.cls(h.primaryClass)}`)}
                    {h.doctorDiagnosis && <span className="text-[var(--muted)]"> · {h.assignedDoctorName.replace(", MD", "")}</span>}
                  </p>
                  {h.doctorNotes && <p className="text-xs leading-relaxed text-[var(--muted)]">{h.doctorNotes}</p>}
                </div>
                <StatusPill status={h.status} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Sign-off */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5 border-t border-[var(--line)] px-5 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold text-[var(--ink)]">{tx("Your review", "আপনার রিভিউ")}</h3>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={tx("Note templates", "নোট টেমপ্লেট")}>
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setNotes(bn ? t.noteBn : t.noteEn);
                  setOutcome(t.status);
                }}
                className={cn(
                  "rounded-lg border border-[var(--line-strong)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-2)] transition-colors duration-150 hover:border-[var(--primary)] hover:text-[var(--primary)]",
                  focusRing,
                )}
              >
                {bn ? t.bn : t.en}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] px-3.5 py-3">
          <p className="text-[13px] text-[var(--ink-2)]">
            {tx("AI's top match:", "AI-এর প্রথম মত:")}{" "}
            <span className="font-semibold text-[var(--ink)]">
              {v.cls(selected.primaryClass)} · {v.n(selected.confidenceScore, 0)}%
            </span>
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={tx("Do you agree with the AI?", "আপনি কি AI-এর সঙ্গে একমত?")}>
            {AI_FEEDBACK.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={feedback === f.value}
                onClick={() => setFeedback(f.value)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors duration-150",
                  focusRing,
                  feedback === f.value
                    ? "border-[var(--primary)] bg-[var(--primary-tint)] text-[var(--primary)]"
                    : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--primary)]",
                )}
              >
                {bn ? f.bn : f.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="doctor-diagnosis" className="text-[13px] font-medium text-[var(--ink-2)]">
              {tx("Diagnosis", "রোগ নির্ণয়")}
            </label>
            <select
              id="doctor-diagnosis"
              value={diagnosis}
              aria-invalid={showErrors && !diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className={cn(fieldClass, "h-10")}
            >
              <option value="" disabled>
                {tx("Choose your diagnosis", "আপনার রোগ নির্ণয় বাছুন")}
              </option>
              {/* free-text diagnosis from an earlier review */}
              {diagnosis && !DIAGNOSIS_OPTIONS.has(diagnosis) && <option value={diagnosis}>{diagnosis}</option>}
              {(Object.keys(LESION_CLASS_INFO) as LesionClassCode[]).map((code) => (
                <option key={code} value={LESION_CLASS_INFO[code].name}>
                  {v.cls(code)}
                </option>
              ))}
              <option value={EXTRA_DIAGNOSES[0]}>
                {tx("Suspected melanoma, urgent biopsy", "সন্দেহজনক মেলানোমা, জরুরি বায়োপসি")}
              </option>
              <option value={EXTRA_DIAGNOSES[1]}>{tx("Benign compound nevus confirmed", "নিরীহ কম্পাউন্ড নেভাস নিশ্চিত")}</option>
            </select>
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-[13px] font-medium text-[var(--ink-2)]">{tx("Outcome for the patient", "রোগীর জন্য সিদ্ধান্ত")}</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: "reviewed", en: "Routine care", bn: "নিয়মিত যত্ন" },
                  { value: "follow_up_required", en: "Clinic / biopsy", bn: "ক্লিনিক / বায়োপসি" },
                ] as const
              ).map((o) => (
                <label
                  key={o.value}
                  className={cn(
                    "flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors duration-150 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--primary)]",
                    outcome === o.value
                      ? o.value === "reviewed"
                        ? "border-[#16a34a] bg-[#16a34a]/10 text-[#15803d] dark:text-[#86efac]"
                        : "border-[#d97706] bg-[#d97706]/10 text-[#a16207] dark:text-[#fcd34d]"
                      : "border-[var(--line-strong)] text-[var(--ink-2)] hover:bg-[var(--surface-subtle)]",
                  )}
                >
                  <input
                    type="radio"
                    name="outcome"
                    value={o.value}
                    checked={outcome === o.value}
                    onChange={() => setOutcome(o.value)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 rounded-full border-2",
                      outcome === o.value ? "border-current bg-current" : "border-[var(--line-strong)]",
                    )}
                  />
                  <span className="truncate">{bn ? o.bn : o.en}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="doctor-notes" className="text-[13px] font-medium text-[var(--ink-2)]">
            {tx("Note to the patient", "রোগীর জন্য নোট")}
          </label>
          <textarea
            id="doctor-notes"
            rows={3}
            aria-invalid={showErrors && !notes.trim()}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={tx("What you saw, and what they should do next", "আপনি কী দেখেছেন, আর রোগীর এখন কী করা উচিত")}
            className={cn(fieldClass, "min-h-24 resize-y py-2.5 leading-relaxed")}
          />
          <p className="text-xs text-[var(--muted)]">{tx("The patient sees this note in their app.", "রোগী এই নোট তাঁর অ্যাপে দেখবেন।")}</p>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {signedId === selected.id ? (
            <p role="status" className="flex items-center gap-2 text-sm font-medium text-[#15803d] dark:text-[#86efac]">
              <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
              {tx("Signed off. The patient has been notified.", "সাইন-অফ হয়েছে। রোগীকে জানানো হয়েছে।")}
            </p>
          ) : showErrors && (!diagnosis || !notes.trim() || !feedback) ? (
            <p role="alert" className="text-sm font-medium text-[#b91c1c] dark:text-[#fca5a5]">
              {tx("Before signing off, add: ", "সাইন-অফের আগে দিন: ")}
              {[
                !feedback && tx("your view of the AI result", "AI-এর ফল নিয়ে আপনার মত"),
                !diagnosis && tx("a diagnosis", "রোগ নির্ণয়"),
                !notes.trim() && tx("a note to the patient", "রোগীর জন্য নোট"),
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            {signedId === selected.id && nextPending && (
              <button type="button" onClick={() => selectCase(nextPending.id)} className={btn.secondary}>
                {tx("Next case", "পরের কেস")}
                <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
            <button type="submit" className={btn.primary}>
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              {selected.status === "awaiting_review" ? tx("Sign off", "সাইন-অফ করুন") : tx("Update review", "রিভিউ হালনাগাদ করুন")}
            </button>
          </div>
        </div>
      </form>
    </section>
  ) : (
    <div className="flex items-center justify-center rounded-2xl border border-dashed border-[var(--line-strong)] p-10 text-sm text-[var(--muted)] xl:col-span-8">
      {tx("Pick a case from the list to start.", "শুরু করতে তালিকা থেকে একটি কেস বাছুন।")}
    </div>
  );

  /* ---------------- completed ---------------- */

  const completedView = (
    <Panel
      title={tx("Signed-off cases", "সাইন-অফ করা কেস")}
      description={tx("Your diagnosis next to what the AI suggested", "AI যা বলেছিল তার পাশে আপনার রোগ নির্ণয়")}
      bodyClassName="px-0 pb-2 sm:px-0"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-y border-[var(--line)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--muted)]">
              <th scope="col" className="px-6 py-2.5 font-medium">
                {tx("Patient", "রোগী")}
              </th>
              <th scope="col" className="px-3 py-2.5 font-medium">
                {tx("AI suggested", "AI-এর মত")}
              </th>
              <th scope="col" className="px-3 py-2.5 font-medium">
                {tx("Your diagnosis", "আপনার নির্ণয়")}
              </th>
              <th scope="col" className="px-3 py-2.5 font-medium">
                {tx("Match", "মিল")}
              </th>
              <th scope="col" className="px-3 py-2.5 font-medium">
                {tx("Outcome", "সিদ্ধান্ত")}
              </th>
              <th scope="col" className="px-6 py-2.5 text-right font-medium">
                {tx("Signed", "সাইন")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {completed.map((c) => {
              const match = aiAgreed(c);
              return (
                <tr key={c.id} className="transition-colors duration-150 hover:bg-[var(--surface-subtle)]">
                  <td className="px-6 py-3">
                    <button
                      type="button"
                      onClick={() => selectCase(c.id)}
                      className={cn("flex items-center gap-3 rounded-lg text-left", focusRing)}
                    >
                      <LesionPreview
                        imageUrl={c.imageUrl}
                        seed={c.lesionVisualSeed}
                        lesionClass={c.primaryClass}
                        className="h-10 w-10 rounded-lg border-0"
                      />
                      <span>
                        <span className="block font-semibold text-[var(--ink)] hover:text-[var(--primary)]">{c.patientName}</span>
                        <span className="block text-xs text-[var(--muted)]">{v.loc(c.bodyLocation)}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-3 text-[var(--ink-2)]">
                    {v.cls(c.primaryClass)} <span className="tabular-nums text-[var(--muted)]">{v.n(c.confidenceScore, 0)}%</span>
                  </td>
                  <td className="max-w-[16rem] px-3 py-3 text-[var(--ink)]">{c.doctorDiagnosis ?? "—"}</td>
                  <td className="px-3 py-3">
                    {c.aiFeedback === "uncertain" ? (
                      <Pill tone="slate">{tx("Uncertain", "নিশ্চিত নই")}</Pill>
                    ) : match === null ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : match ? (
                      <Pill tone="green">{tx("Agreed", "মিলেছে")}</Pill>
                    ) : (
                      <Pill tone="amber">{tx("Revised", "সংশোধিত")}</Pill>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <StatusPill status={c.status} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-3 text-right text-[13px] tabular-nums text-[var(--muted)]">
                    {c.reviewedAt ? v.date(c.reviewedAt) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );

  const headline =
    pending.length === 0
      ? tx("Queue is clear. Nice work.", "কিউ খালি। দারুণ কাজ।")
      : bn
        ? `${v.d(pending.length)}টি কেস অপেক্ষায়, এর মধ্যে ${v.d(urgent.length)}টি জরুরি।${oldest ? ` সবচেয়ে পুরোনোটি ${v.waited(oldest.uploadedAt)} ধরে অপেক্ষায়।` : ""}`
        : `${pending.length} ${pending.length === 1 ? "case is" : "cases are"} waiting, ${urgent.length} urgent.${oldest ? ` The oldest has waited ${v.waited(oldest.uploadedAt)}.` : ""}`;

  return (
    <DashboardShell
      role="doctor"
      userName={DOCTOR.name}
      userSubtitle={tx("Dermatologic oncology", "ডার্মাটোলজিক অনকোলজি")}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
    >
      <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[28px]">
              {activeTab === "queue" ? tx("Review queue", "রিভিউ কিউ") : tx("Signed-off cases", "সাইন-অফ করা কেস")}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{headline}</p>
          </div>
          {urgent[0] && (
            <button type="button" onClick={() => selectCase(urgent[0].id)} className={btn.primary}>
              <ShieldAlert aria-hidden="true" className="h-4 w-4" />
              {tx("Open most urgent", "সবচেয়ে জরুরিটি খুলুন")}
            </button>
          )}
        </header>

        <StatStrip
          stats={[
            {
              label: tx("Waiting for you", "আপনার অপেক্ষায়"),
              value: v.d(pending.length),
              icon: <Inbox />,
              hint: oldest
                ? tx(`Oldest: ${v.waited(oldest.uploadedAt)}`, `সবচেয়ে পুরোনো: ${v.waited(oldest.uploadedAt)}`)
                : tx("Nothing waiting", "কিছু অপেক্ষায় নেই"),
            },
            {
              label: tx("Urgent", "জরুরি"),
              value: v.d(urgent.length),
              icon: <AlertTriangle />,
              tone: urgent.length ? "red" : undefined,
              hint: tx("Critical or high risk", "জরুরি বা উচ্চ ঝুঁকি"),
            },
            {
              label: tx("Signed off", "সাইন-অফ"),
              value: v.d(completed.length),
              icon: <FileCheck2 />,
              hint: tx(
                `${completed.filter((c) => c.status === "follow_up_required").length} sent to clinic`,
                `${v.d(completed.filter((c) => c.status === "follow_up_required").length)}টি ক্লিনিকে পাঠানো`,
              ),
            },
            {
              label: tx("AI agreed with you", "AI আপনার সঙ্গে মিলেছে"),
              value: rated ? `${v.n((agreed / rated) * 100)}%` : "—",
              icon: <Sparkles />,
              hint: tx(`${agreed} of ${rated} rated cases`, `${v.d(rated)}টির মধ্যে ${v.d(agreed)}টি কেস`),
            },
          ]}
        />

        {activeTab === "queue" ? (
          <div className="grid items-start gap-6 xl:grid-cols-12">
            {queuePanel}
            {casePanel}
          </div>
        ) : (
          completedView
        )}
      </div>
    </DashboardShell>
  );
}
