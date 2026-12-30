"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { LESION_CLASS_INFO } from "@/mocks/mock-data";
import { cn } from "@/lib/utils";
import type { AiFeedback, CaseStatus, LesionCase, LesionClassCode } from "@/types/lesion";
import { btn, fieldClass, focusRing, useVocab } from "./kit";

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

/** Suggested outcome: urgent cases default to a clinic visit, never to routine care. */
function defaultOutcome(c?: LesionCase): CaseStatus {
  if (!c) return "reviewed";
  if (c.status === "follow_up_required") return "follow_up_required";
  if (c.status === "reviewed") return "reviewed";
  return c.riskLevel === "critical" || c.riskLevel === "high" ? "follow_up_required" : "reviewed";
}

export interface ReviewPayload {
  doctorDiagnosis: string;
  doctorNotes: string;
  status: CaseStatus;
  aiFeedback?: AiFeedback;
}

/** The doctor's sign-off. Mount with a key per case so nothing carries over between patients. */
export function ReviewForm({
  c,
  signed,
  onNext,
  onSubmit,
}: {
  c: LesionCase;
  signed: boolean;
  onNext?: () => void;
  onSubmit: (review: ReviewPayload) => void;
}) {
  const v = useVocab();
  const { tx, bn } = v;
  // Never pre-filled from the AI: the doctor picks the diagnosis themselves.
  const [diagnosis, setDiagnosis] = useState(c.doctorDiagnosis ?? "");
  const [notes, setNotes] = useState(c.doctorNotes ?? "");
  const [feedback, setFeedback] = useState<AiFeedback | null>(c.aiFeedback ?? null);
  const [outcome, setOutcome] = useState<CaseStatus>(() => defaultOutcome(c));
  const [showErrors, setShowErrors] = useState(false);
  const needsFeedback = !c.notAnalysed && !feedback;
  const incomplete = !diagnosis || !notes.trim() || needsFeedback;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowErrors(incomplete);
    if (incomplete) return;
    onSubmit({ doctorDiagnosis: diagnosis, doctorNotes: notes.trim(), status: outcome, aiFeedback: feedback ?? undefined });
  };

  return (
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

      {!c.notAnalysed && (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] px-3.5 py-3">
        <p className="text-[13px] text-[var(--ink-2)]">
          {tx("AI's top match:", "AI-এর প্রথম মত:")}{" "}
          <span className="font-semibold text-[var(--ink)]">
            {v.cls(c.primaryClass)} · {v.n(c.confidenceScore, 0)}%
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
      )}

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
        {signed ? (
          <p role="status" className="flex items-center gap-2 text-sm font-medium text-[#15803d] dark:text-[#86efac]">
            <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
            {tx("Signed off. The patient has been notified.", "সাইন-অফ হয়েছে। রোগীকে জানানো হয়েছে।")}
          </p>
        ) : showErrors && incomplete ? (
          <p role="alert" className="text-sm font-medium text-[#b91c1c] dark:text-[#fca5a5]">
            {tx("Before signing off, add: ", "সাইন-অফের আগে দিন: ")}
            {[
              needsFeedback && tx("your view of the AI result", "AI-এর ফল নিয়ে আপনার মত"),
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
          {signed && onNext && (
            <button type="button" onClick={onNext} className={btn.secondary}>
              {tx("Next case", "পরের কেস")}
              <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
          <button type="submit" className={btn.primary}>
            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
            {c.status === "awaiting_review" ? tx("Sign off", "সাইন-অফ করুন") : tx("Update review", "রিভিউ হালনাগাদ করুন")}
          </button>
        </div>
      </div>
    </form>
  );
}
