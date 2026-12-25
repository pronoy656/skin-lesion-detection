"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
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
import { INITIAL_USERS, LESION_CLASS_INFO } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import type { LesionCase, LesionClassCode, RiskLevel } from "@/types/lesion";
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
  diagnosisMatches,
} from "./kit";
import { AlertsPanel, AskPatient, AskSecondOpinion, ComparePhotos, GiveSecondOpinion, LabResult, ReportButton, alertsFor } from "./CaseTools";
import { ReviewForm } from "./ReviewForm";

const RISK_ORDER: Record<RiskLevel, number> = { critical: 0, high: 1, moderate: 2, low: 3 };

const ABCDE_ROWS = [
  { key: "A", en: "Asymmetry", bn: "অসমতা" },
  { key: "B", en: "Border", bn: "কিনারা" },
  { key: "C", en: "Colour", bn: "রং" },
  { key: "D", en: "Diameter", bn: "ব্যাস" },
  { key: "E", en: "Evolving", bn: "পরিবর্তন" },
] as const;

type Tab = "queue" | "completed";

type RiskFilter = "all" | RiskLevel;

export function DoctorDashboard() {
  const { cases: allCases, users, seenAlerts, submitDoctorReview, markAlertsSeen, modelMetrics } = usePlatform();
  // No real accounts yet, so the demo lets you switch between the verified doctors.
  const [doctorId, setDoctorId] = useState("DOC-201");
  const doctors = users.filter((u) => u.role === "doctor" && u.status === "active");
  const me = doctors.find((u) => u.id === doctorId) ?? doctors[0] ?? INITIAL_USERS.filter((u) => u.role === "doctor")[0];
  const cases = useMemo(() => allCases.filter((c) => c.assignedDoctorId === me.id), [allCases, me.id]);
  const consults = allCases.filter((c) => c.secondOpinion?.doctorId === me.id && c.assignedDoctorId !== me.id);
  const alerts = alertsFor(me.id, allCases).filter((a) => !seenAlerts.includes(a.key));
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
  const lab = completed.filter((c) => c.labResult);
  const labDoctor = lab.filter((c) => c.labResult && diagnosisMatches(c.doctorDiagnosis ?? "", c.labResult.code)).length;
  const labRead = lab.filter((c) => !c.notAnalysed);
  const labAi = labRead.filter((c) => c.primaryClass === c.labResult?.code).length;
  const oldest = [...pending].sort((a, b) => a.uploadedAt.localeCompare(b.uploadedAt))[0];

  const [selectedId, setSelectedId] = useState("");
  const selected = [...cases, ...consults].find((c) => c.id === selectedId) ?? visible[0] ?? cases[0] ?? consults[0];
  const isMine = selected?.assignedDoctorId === me.id;

  const [signedId, setSignedId] = useState<string | null>(null);

  const selectCase = (id: string) => {
    setSelectedId(id);
    setSignedId(null);
    setZoom(1);
    setActiveTab("queue");
    markAlertsSeen(alerts.filter((a) => a.caseId === id).map((a) => a.key));
  };

  const switchDoctor = (id: string) => {
    setDoctorId(id);
    setSelectedId("");
    setSignedId(null);
    setZoom(1);
  };

  const earlier = selected
    ? allCases
        .filter(
          (c) =>
            c.patientId === selected.patientId &&
            c.bodyLocation === selected.bodyLocation &&
            c.id !== selected.id &&
            c.uploadedAt < selected.uploadedAt,
        )
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
    : [];

  const history = selected
    ? allCases
        .filter((c) => c.patientId === selected.patientId && c.id !== selected.id)
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
    : [];

  const nextPending = pending.find((c) => c.id !== selected?.id);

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
              {v.read(c)}
              {!c.notAnalysed && ` · ${v.n(c.confidenceScore, 0)}%`}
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
        {visible.length === 0 && consults.length === 0 && (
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
        {consults.length > 0 && (
          <div>
            <h3 className="px-3 pb-1.5 text-xs font-medium text-[var(--muted)]">
              {tx(`Second opinions asked of you · ${consults.length}`, `আপনার মতামত চাওয়া হয়েছে · ${v.d(consults.length)}`)}
            </h3>
            <ul className="space-y-1">{consults.map(renderQueueItem)}</ul>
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
    <section
      aria-labelledby="case-title"
      // keep the open case fixed once the doctor starts working on it, even if a more urgent one arrives
      onFocusCapture={() => setSelectedId(selected.id)}
      className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] xl:col-span-8"
    >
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
              {selected.notAnalysed ? tx("No AI analysis", "AI বিশ্লেষণ নেই") : tx(`AI differential · ${selected.modelVersion}`, `AI-এর সম্ভাব্য তালিকা · ${selected.modelVersion}`)}
            </h3>
            <div className="space-y-3">
              {selected.notAnalysed && (
                <p className="text-sm leading-relaxed text-[var(--ink-2)]">
                  {tx(
                    "This is an uploaded photo. No AI looked at it, and the risk level comes only from the patient's answers.",
                    "এটি আপলোড করা ছবি। কোনো AI এটি দেখেনি, ঝুঁকির মাত্রা শুধু রোগীর উত্তর থেকে এসেছে।",
                  )}
                </p>
              )}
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
                    {warn == null ? null : warn ? (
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

      {earlier.length > 0 && (
        <div className="border-t border-[var(--line)] px-5 py-6 sm:px-6">
          <ComparePhotos key={selected.id} c={selected} earlier={earlier} />
        </div>
      )}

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
                    {h.doctorDiagnosis ?? (h.notAnalysed ? v.read(h) : tx(`AI only: ${v.read(h)}`, `শুধু AI: ${v.read(h)}`))}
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

      {isMine ? (
        <>
          <ReviewForm
            key={`${selected.id}-${selected.reviewedAt ?? ""}`}
            c={selected}
            signed={signedId === selected.id}
            onNext={nextPending ? () => selectCase(nextPending.id) : undefined}
            onSubmit={(review) => {
              submitDoctorReview(selected.id, { ...review, reviewerName: me.name });
              setSelectedId(selected.id);
              setSignedId(selected.id);
            }}
          />
          <div className="grid items-start gap-4 border-t border-[var(--line)] px-5 py-6 sm:px-6 lg:grid-cols-2">
            <AskPatient key={`ask-${selected.id}`} c={selected} doctorName={me.name} />
            <AskSecondOpinion key={`opinion-${selected.id}`} c={selected} me={me} doctors={doctors} />
            {selected.reviewedAt && (
              <>
                <LabResult key={`lab-${selected.id}`} c={selected} doctorName={me.name} />
                <div className="rounded-xl border border-[var(--line)] p-4">
                  <h3 className="mb-3 text-sm font-semibold text-[var(--ink)]">{tx("Report or referral letter", "রিপোর্ট বা রেফারেল চিঠি")}</h3>
                  <ReportButton c={selected} doctor={me} />
                </div>
              </>
            )}
          </div>
        </>
      ) : (
        <GiveSecondOpinion key={selected.id} c={selected} me={me} />
      )}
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
      description={
        lab.length === 0
          ? tx("Add biopsy results to see how often you and the AI were right", "আপনি ও AI কতবার ঠিক ছিলেন দেখতে বায়োপসির ফল যোগ করুন")
          : tx(
              `Confirmed by biopsy: you were right in ${labDoctor} of ${lab.length}, the AI in ${labAi} of ${labRead.length}`,
              `বায়োপসিতে নিশ্চিত: আপনি ${v.d(lab.length)}টির ${v.d(labDoctor)}টিতে, AI ${v.d(labRead.length)}টির ${v.d(labAi)}টিতে ঠিক ছিল`,
            )
      }
      bodyClassName="px-0 pb-2 sm:px-0"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-sm">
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
                {tx("Biopsy result", "বায়োপসির ফল")}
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
                    {v.read(c)} {!c.notAnalysed && <span className="tabular-nums text-[var(--muted)]">{v.n(c.confidenceScore, 0)}%</span>}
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
                  <td className="px-3 py-3 text-[var(--ink-2)]">{c.labResult ? v.cls(c.labResult.code) : "—"}</td>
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
      userName={me.name.replace(", MD", "")}
      userSubtitle={me.specialty ?? tx("Dermatologist", "চর্মরোগ বিশেষজ্ঞ")}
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
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
              {tx("Demo: view as", "ডেমো: যাঁর হয়ে দেখছেন")}
              <select value={me.id} onChange={(e) => switchDoctor(e.target.value)} className={cn(fieldClass, "h-10 w-auto")}>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name.replace(", MD", "")}
                  </option>
                ))}
              </select>
            </label>
          {urgent[0] && (
            <button type="button" onClick={() => selectCase(urgent[0].id)} className={btn.primary}>
              <ShieldAlert aria-hidden="true" className="h-4 w-4" />
              {tx("Open most urgent", "সবচেয়ে জরুরিটি খুলুন")}
            </button>
          )}
          </div>
        </header>

        <AlertsPanel alerts={alerts} onOpen={selectCase} onDismiss={() => markAlertsSeen(alerts.map((a) => a.key))} />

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
