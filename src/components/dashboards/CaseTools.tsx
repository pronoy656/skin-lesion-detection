"use client";

import React, { useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Bell, FileText, MessageCircleQuestion, Microscope, Users } from "lucide-react";
import { LesionPreview } from "@/components/LesionPreview";
import { APP_CONFIG } from "@/config/app";
import { usePlatform } from "@/context/PlatformContext";
import { LESION_CLASS_INFO } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import type { LesionCase, LesionClassCode, PlatformUser } from "@/types/lesion";
import { Pill, btn, daysBetween, diagnosisMatches, fieldClass, focusRing, useVocab } from "./kit";

const ALL_CODES = Object.keys(LESION_CLASS_INFO) as LesionClassCode[];
const box = "rounded-xl border border-[var(--line)] p-4";
const short = (name: string) => name.replace(", MD", "");

/* ---------- alerts ---------- */

export interface DoctorAlert {
  key: string;
  caseId: string;
  kind: "urgent" | "reply" | "opinion-asked" | "opinion-given";
  c: LesionCase;
}

/** Everything on a doctor's desk that wants their attention, seen or not. */
export function alertsFor(doctorId: string, cases: LesionCase[]): DoctorAlert[] {
  return cases.flatMap((c) => {
    const own = c.assignedDoctorId === doctorId;
    const list: DoctorAlert[] = [];
    const add = (kind: DoctorAlert["kind"], stamp = "") => list.push({ key: `${doctorId}|${c.id}|${kind}|${stamp}`, caseId: c.id, kind, c });
    if (own && c.status === "awaiting_review" && (c.riskLevel === "critical" || c.riskLevel === "high")) add("urgent");
    const replied = c.infoRequests?.at(-1)?.repliedAt;
    if (own && replied) add("reply", `${c.infoRequests?.length}`);
    if (own && c.secondOpinion?.repliedAt) add("opinion-given");
    if (c.secondOpinion?.doctorId === doctorId && !c.secondOpinion.repliedAt) add("opinion-asked");
    return list;
  });
}

export function AlertsPanel({ alerts, onOpen, onDismiss }: { alerts: DoctorAlert[]; onOpen: (caseId: string) => void; onDismiss: () => void }) {
  const v = useVocab();
  const { tx } = v;
  const text = (a: DoctorAlert) => {
    const who = a.c.patientName;
    if (a.kind === "urgent") return tx(`Urgent case: ${who}, ${v.loc(a.c.bodyLocation)}`, `জরুরি কেস: ${who}, ${v.loc(a.c.bodyLocation)}`);
    if (a.kind === "reply") return tx(`${who} answered your question`, `${who} আপনার প্রশ্নের উত্তর দিয়েছেন`);
    if (a.kind === "opinion-asked")
      return tx(`${short(a.c.assignedDoctorName)} asks for your opinion on ${who}`, `${who}-এর বিষয়ে ${short(a.c.assignedDoctorName)} আপনার মত চান`);
    return tx(`${short(a.c.secondOpinion?.doctorName ?? "")} gave an opinion on ${who}`, `${who}-এর বিষয়ে ${short(a.c.secondOpinion?.doctorName ?? "")} মত দিয়েছেন`);
  };
  return (
    <section aria-label={tx("New alerts", "নতুন সতর্কতা")} aria-live="polite">
      {alerts.length > 0 && (
        <div className="rounded-2xl border border-[#dc2626]/25 bg-[#dc2626]/[0.05] px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <Bell aria-hidden="true" className="h-4 w-4 text-[#dc2626]" />
              {tx(`${alerts.length} new`, `${v.d(alerts.length)}টি নতুন`)}
            </p>
            <button type="button" onClick={onDismiss} className={btn.ghost}>
              {tx("Mark all as read", "সব পড়া হয়েছে")}
            </button>
          </div>
          <ul className="max-h-40 overflow-y-auto">
            {alerts.map((a) => (
              <li key={a.key}>
                <button
                  type="button"
                  onClick={() => onOpen(a.caseId)}
                  className={cn("w-full rounded-lg px-2 py-1.5 text-left text-sm text-[var(--ink-2)] hover:bg-[var(--surface)] hover:text-[var(--ink)]", focusRing)}
                >
                  {text(a)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/* ---------- compare over time ---------- */

export function ComparePhotos({ c, earlier }: { c: LesionCase; earlier: LesionCase[] }) {
  const v = useVocab();
  const { tx } = v;
  const [pickedId, setPickedId] = useState(earlier[0]?.id);
  const old = earlier.find((e) => e.id === pickedId) ?? earlier[0];
  if (!old) return null;
  const days = daysBetween(old.uploadedAt, c.uploadedAt);
  const demoPair = old.imageUrl?.includes("-edited");

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-[var(--ink)]">{tx("Same spot over time", "সময়ের সাথে একই দাগ")}</h3>
        {earlier.length > 1 && (
          <select
            aria-label={tx("Compare with", "যার সাথে তুলনা")}
            value={old.id}
            onChange={(e) => setPickedId(e.target.value)}
            className={cn(fieldClass, "h-9 w-auto")}
          >
            {earlier.map((e) => (
              <option key={e.id} value={e.id}>
                {v.date(e.uploadedAt, true)}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[old, c].map((x, i) => (
          <figure key={x.id} className="space-y-2">
            <LesionPreview imageUrl={x.imageUrl} seed={x.lesionVisualSeed} lesionClass={x.primaryClass} className="aspect-square h-auto w-full rounded-xl border-0" />
            <figcaption className="text-[13px] text-[var(--ink-2)]">
              <span className="block font-semibold text-[var(--ink)]">
                {i === 0 ? tx("Earlier", "আগে") : tx("Now", "এখন")} · {v.date(x.uploadedAt, true)}
              </span>
              {v.n(x.abcde.diameterMm, 1)} {tx("mm, as reported", "মিমি, রোগীর দেওয়া")}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-2 text-xs text-[var(--muted)]">
        {tx(`${days} days apart.`, `${v.d(days)} দিনের ব্যবধান।`)}{" "}
        {tx("Light and distance can differ between photos.", "ছবির আলো ও দূরত্ব আলাদা হতে পারে।")}
        {demoPair && ` ${tx("Demo: the earlier photo is an edited copy, not a real change.", "ডেমো: আগের ছবিটি সম্পাদিত কপি, আসল পরিবর্তন নয়।")}`}
      </p>
    </div>
  );
}

/* ---------- ask the patient ---------- */

export function AskPatient({ c, doctorName }: { c: LesionCase; doctorName: string }) {
  const { askPatient } = usePlatform();
  const v = useVocab();
  const { tx } = v;
  const [text, setText] = useState("");
  const requests = c.infoRequests ?? [];
  const waiting = requests.length > 0 && !requests[requests.length - 1].repliedAt;
  const quick = [
    tx("Please send a clearer photo in daylight.", "দিনের আলোয় আরও পরিষ্কার একটি ছবি পাঠান।"),
    tx("When did you first notice this spot, and has it changed?", "দাগটি প্রথম কবে দেখেছেন, আর এটি কি বদলেছে?"),
  ];

  return (
    <div className={box}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
        <MessageCircleQuestion aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
        {tx("Ask the patient", "রোগীকে জিজ্ঞেস করুন")}
      </h3>
      {requests.length > 0 && (
        <ul className="mt-3 space-y-3 text-[13px]">
          {requests.map((r, i) => (
            <li key={i} className="space-y-1.5">
              <p className="text-[var(--muted)]">{tx("You", "আপনি")}: {r.message}</p>
              {r.repliedAt && (
                <div className="rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-[var(--ink)]">
                  <p>{c.patientName}: {r.reply}</p>
                  {r.replyImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.replyImageUrl} alt={tx("New photo from the patient", "রোগীর পাঠানো নতুন ছবি")} className="mt-2 max-h-72 rounded-lg" />
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {waiting ? (
        <p className="mt-3 text-[13px] font-medium text-[var(--ink-2)]">{tx("Waiting for the patient's answer.", "রোগীর উত্তরের অপেক্ষায়।")}</p>
      ) : (
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            askPatient(c.id, text.trim(), doctorName);
            setText("");
          }}
        >
          <div className="flex flex-wrap gap-1.5">
            {quick.map((q) => (
              <button key={q} type="button" onClick={() => setText(q)} className={cn("rounded-lg bg-[var(--surface-subtle)] px-2.5 py-1.5 text-left text-xs text-[var(--ink-2)] hover:text-[var(--primary)]", focusRing)}>
                {q}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={tx("Question for the patient", "রোগীর জন্য প্রশ্ন")}
            placeholder={tx("Your question", "আপনার প্রশ্ন")}
            className={cn(fieldClass, "py-2")}
          />
          <button type="submit" disabled={!text.trim()} className={btn.secondary}>
            {tx("Send question", "প্রশ্ন পাঠান")}
          </button>
        </form>
      )}
    </div>
  );
}

/* ---------- second opinion ---------- */

export function AskSecondOpinion({ c, me, doctors }: { c: LesionCase; me: PlatformUser; doctors: PlatformUser[] }) {
  const { askSecondOpinion } = usePlatform();
  const { tx } = useVocab();
  const others = doctors.filter((d) => d.id !== me.id);
  const [doctorId, setDoctorId] = useState("");
  const [question, setQuestion] = useState("");
  const [consent, setConsent] = useState(false);
  const op = c.secondOpinion;
  const chosen = others.find((d) => d.id === doctorId);

  return (
    <div className={box}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
        <Users aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
        {tx("Second opinion", "দ্বিতীয় মতামত")}
      </h3>
      {op ? (
        <div className="mt-3 space-y-2 text-[13px]">
          <p className="text-[var(--muted)]">{tx("You", "আপনি")}: {op.question}</p>
          <p className="rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-[var(--ink)]">
            {op.reply ? `${short(op.doctorName)}: ${op.reply}` : tx(`Waiting for ${short(op.doctorName)}.`, `${short(op.doctorName)}-এর উত্তরের অপেক্ষায়।`)}
          </p>
        </div>
      ) : others.length === 0 ? (
        <p className="mt-3 text-[13px] text-[var(--muted)]">{tx("No other verified doctor is available.", "আর কোনো যাচাইকৃত ডাক্তার নেই।")}</p>
      ) : (
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (chosen && question.trim() && consent) askSecondOpinion(c.id, chosen, question.trim(), me.name);
          }}
        >
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} aria-label={tx("Choose a doctor", "ডাক্তার বাছুন")} className={cn(fieldClass, "h-10")}>
            <option value="" disabled>
              {tx("Choose a doctor", "ডাক্তার বাছুন")}
            </option>
            {others.map((d) => (
              <option key={d.id} value={d.id}>
                {short(d.name)}
              </option>
            ))}
          </select>
          <textarea
            rows={2}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            aria-label={tx("Question for the other doctor", "অন্য ডাক্তারের জন্য প্রশ্ন")}
            placeholder={tx("What would you like them to look at?", "তাঁকে কী দেখতে বলবেন?")}
            className={cn(fieldClass, "py-2")}
          />
          <label className="flex items-start gap-2 text-[13px] text-[var(--ink-2)]">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--primary)]" />
            {tx("The patient agreed to share this case with that doctor.", "রোগী ওই ডাক্তারের সাথে কেসটি শেয়ার করতে সম্মতি দিয়েছেন।")}
          </label>
          <button type="submit" disabled={!chosen || !question.trim() || !consent} className={btn.secondary}>
            {tx("Ask for opinion", "মতামত চান")}
          </button>
        </form>
      )}
    </div>
  );
}

/** What the consulted doctor sees instead of the sign-off form. */
export function GiveSecondOpinion({ c, me }: { c: LesionCase; me: PlatformUser }) {
  const { replySecondOpinion } = usePlatform();
  const { tx } = useVocab();
  const [text, setText] = useState("");
  const op = c.secondOpinion;
  if (!op) return null;
  return (
    <div className="space-y-3 border-t border-[var(--line)] px-5 py-6 sm:px-6">
      <h3 className="text-[15px] font-semibold text-[var(--ink)]">
        {tx(`${short(c.assignedDoctorName)} asks for your opinion`, `${short(c.assignedDoctorName)} আপনার মতামত চান`)}
      </h3>
      <p className="rounded-lg bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--ink)]">{op.question}</p>
      {op.reply ? (
        <p role="status" className="text-sm text-[var(--ink-2)]">{tx("Your opinion:", "আপনার মতামত:")} {op.reply}</p>
      ) : (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) replySecondOpinion(c.id, text.trim(), me.name);
          }}
        >
          <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} aria-label={tx("Your opinion", "আপনার মতামত")} className={cn(fieldClass, "py-2.5")} />
          <button type="submit" disabled={!text.trim()} className={btn.primary}>
            {tx("Send opinion", "মতামত পাঠান")}
          </button>
        </form>
      )}
      <p className="text-xs text-[var(--muted)]">
        {tx("The treating doctor makes the final decision and signs off.", "চূড়ান্ত সিদ্ধান্ত ও সাইন-অফ করবেন দায়িত্বপ্রাপ্ত ডাক্তার।")}
      </p>
    </div>
  );
}

/* ---------- biopsy result ---------- */

export function LabResult({ c, doctorName }: { c: LesionCase; doctorName: string }) {
  const { recordLabResult } = usePlatform();
  const v = useVocab();
  const { tx } = v;
  const [code, setCode] = useState<LesionClassCode | "">("");
  const lab = c.labResult;
  const verdict = (ok: boolean) => <Pill tone={ok ? "green" : "amber"}>{ok ? tx("Matched", "মিলেছে") : tx("Did not match", "মেলেনি")}</Pill>;

  return (
    <div className={box}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
        <Microscope aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
        {tx("Biopsy result", "বায়োপসির ফল")}
      </h3>
      {lab ? (
        <div className="mt-3 space-y-2 text-[13px] text-[var(--ink-2)]">
          <p className="text-sm font-semibold text-[var(--ink)]">
            {v.cls(lab.code)} <span className="font-normal text-[var(--muted)]">· {v.date(lab.recordedAt, true)}</span>
          </p>
          {c.doctorDiagnosis && <p className="flex items-center gap-2">{tx("Your diagnosis", "আপনার নির্ণয়")} {verdict(diagnosisMatches(c.doctorDiagnosis, lab.code))}</p>}
          {!c.notAnalysed && <p className="flex items-center gap-2">{tx("AI's top match", "AI-এর প্রথম মত")} {verdict(c.primaryClass === lab.code)}</p>}
        </div>
      ) : (
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (code) recordLabResult(c.id, code, doctorName);
          }}
        >
          <select value={code} onChange={(e) => setCode(e.target.value as LesionClassCode)} aria-label={tx("Biopsy result", "বায়োপসির ফল")} className={cn(fieldClass, "h-10 w-auto min-w-48 flex-1")}>
            <option value="" disabled>
              {tx("Choose the lab's finding", "ল্যাবের ফল বাছুন")}
            </option>
            {ALL_CODES.map((k) => (
              <option key={k} value={k}>
                {v.cls(k)}
              </option>
            ))}
          </select>
          <button type="submit" disabled={!code} className={btn.secondary}>
            {tx("Save result", "ফল সংরক্ষণ")}
          </button>
        </form>
      )}
    </div>
  );
}

/* ---------- printable report ---------- */

/** Opens the browser's print dialog with a one-page letter; "Save as PDF" there makes the PDF. */
export function ReportButton({ c, doctor }: { c: LesionCase; doctor: PlatformUser }) {
  const v = useVocab();
  const { tx } = v;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const print = async () => {
    flushSync(() => setOpen(true));
    await Promise.all([...(ref.current?.querySelectorAll("img") ?? [])].map((img) => img.decode().catch(() => undefined)));
    window.print();
    setOpen(false);
  };

  const rows: [string, React.ReactNode][] = [
    [tx("Patient", "রোগী"), `${c.patientName}, ${tx(`${c.patientAge} years`, `${v.d(c.patientAge)} বছর`)}`],
    [tx("Case", "কেস"), c.id],
    [tx("Site", "স্থান"), v.loc(c.bodyLocation)],
    [tx("Photo received", "ছবি এসেছে"), v.date(c.uploadedAt, true)],
    [tx("Reviewed", "রিভিউ"), c.reviewedAt ? v.date(c.reviewedAt, true) : "—"],
    [tx("Diagnosis (from photo)", "রোগ নির্ণয় (ছবি দেখে)"), c.doctorDiagnosis],
    [
      tx("Next step", "পরের পদক্ষেপ"),
      c.status === "follow_up_required" ? tx("Referred for clinic visit / biopsy", "ক্লিনিক ভিজিট / বায়োপসির জন্য রেফার") : tx("Routine care", "নিয়মিত যত্ন"),
    ],
    [tx("Doctor's note", "ডাক্তারের নোট"), c.doctorNotes],
    ...(c.labResult ? [[tx("Biopsy result", "বায়োপসির ফল"), `${v.cls(c.labResult.code)} (${v.date(c.labResult.recordedAt, true)})`] as [string, string]] : []),
    [tx("AI suggestion", "AI-এর মত"), c.notAnalysed ? v.read(c) : `${v.read(c)}, ${v.n(c.confidenceScore)}%`],
  ];

  return (
    <>
      <button type="button" onClick={print} className={btn.secondary}>
        <FileText aria-hidden="true" className="h-4 w-4" />
        {tx("Print or save as PDF", "প্রিন্ট বা PDF করুন")}
      </button>
      {open &&
        createPortal(
          <div ref={ref} className="print-report">
            <h1>{c.status === "follow_up_required" ? tx("Dermatology referral letter", "চর্মরোগ রেফারেল চিঠি") : tx("Skin lesion review report", "ত্বকের দাগের রিভিউ রিপোর্ট")}</h1>
            <p>{APP_CONFIG.name} · {tx("DEMO: fictional patient, not a medical document", "ডেমো: কাল্পনিক রোগী, চিকিৎসা নথি নয়")}</p>
            <div className="print-report-body">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {c.imageUrl && <img src={c.imageUrl} alt="" />}
              <table>
                <tbody>
                  {rows.map(([k, val]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="print-report-sign">
              {doctor.name}
              <br />
              {tx("Licence", "লাইসেন্স")}: {doctor.licenseNumber}
              <br />
              {tx("Signature", "স্বাক্ষর")}: ____________________
            </p>
            <p>{tx("Based on a photo only. It does not replace an in-person examination.", "শুধু ছবি দেখে তৈরি। সরাসরি পরীক্ষার বিকল্প নয়।")}</p>
          </div>,
          document.body,
        )}
    </>
  );
}
