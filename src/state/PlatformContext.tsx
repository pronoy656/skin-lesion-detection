"use client";

import React, { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_LESION_CASES,
  INITIAL_MODEL_METRICS,
  INITIAL_USERS,
} from "@/mocks/mock-data";
import type {
  AiFeedback,
  AuditLogEntry,
  CaseStatus,
  LesionCase,
  LesionClassCode,
  ModelMetrics,
  PlatformUser,
  UserRole,
} from "@/types/lesion";

/* ------------------------------------------------------------------
   Demo data store. There is no server yet: everything lives in this
   browser's localStorage, so it survives a refresh and stays in sync
   between tabs, but is never sent anywhere. Replace with a real API
   before using patient data.
   ------------------------------------------------------------------ */

interface DemoState {
  cases: LesionCase[];
  users: PlatformUser[];
  modelMetrics: ModelMetrics;
  auditLogs: AuditLogEntry[];
  /** Alert keys a doctor has already opened. */
  seenAlerts: string[];
  /** True when the browser refused to save (storage full or blocked). */
  saveFailed: boolean;
}

const STORAGE_KEY = "dermascan-demo-v1";

const INITIAL_STATE: DemoState = {
  cases: INITIAL_LESION_CASES,
  users: INITIAL_USERS,
  modelMetrics: INITIAL_MODEL_METRICS,
  auditLogs: INITIAL_AUDIT_LOGS,
  seenAlerts: [],
  saveFailed: false,
};

let state: DemoState | null = null;
const listeners = new Set<() => void>();

function load(): DemoState {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && ["cases", "users", "auditLogs", "seenAlerts"].every((k) => Array.isArray(saved[k]))) {
      return { ...INITIAL_STATE, cases: saved.cases, users: saved.users, auditLogs: saved.auditLogs, seenAlerts: saved.seenAlerts };
    }
  } catch {}
  return INITIAL_STATE;
}

const getSnapshot = () => (state ??= load());
const getServerSnapshot = () => INITIAL_STATE;
const notify = () => listeners.forEach((l) => l());

function onStorage(e: StorageEvent) {
  if (e.key !== STORAGE_KEY && e.key !== null) return;
  state = load();
  notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function update(change: (prev: DemoState) => DemoState) {
  const next = change(getSnapshot());
  let saveFailed = false;
  try {
    const { cases, users, auditLogs, seenAlerts } = next;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cases, users, auditLogs, seenAlerts }));
  } catch {
    saveFailed = true;
  }
  state = { ...next, saveFailed };
  notify();
}

function formatNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

type LogInput = Omit<AuditLogEntry, "id" | "timestamp">;

const withLog = (s: DemoState, entry: LogInput): DemoState => ({
  ...s,
  auditLogs: [{ ...entry, id: `LOG-${902 + s.auditLogs.length}`, timestamp: formatNow() }, ...s.auditLogs],
});

/** Change one case and write the matching audit entry. */
function updateCase(caseId: string, change: (c: LesionCase) => LesionCase, log: Omit<LogInput, "target">) {
  update((s) => withLog({ ...s, cases: s.cases.map((c) => (c.id === caseId ? change(c) : c)) }, { ...log, target: caseId }));
}

const actions = {
  addAuditLog: (entry: LogInput) => update((s) => withLog(s, entry)),

  addLesionCase: (newCase: LesionCase) =>
    update((s) =>
      withLog(
        { ...s, cases: [newCase, ...s.cases] },
        newCase.notAnalysed
          ? {
              actor: newCase.patientName,
              actorRole: "user",
              action: "Sent a photo for review (not analysed by AI)",
              target: newCase.id,
              severity: newCase.riskLevel === "high" ? "warning" : "info",
            }
          : {
              actor: newCase.modelVersion,
              actorRole: "system",
              action: `New scan classified as ${newCase.primaryLabel} (${newCase.confidenceScore.toFixed(1)}%)`,
              target: newCase.id,
              severity: newCase.riskLevel === "critical" ? "critical" : newCase.riskLevel === "high" ? "warning" : "info",
            },
      ),
    ),

  submitDoctorReview: (
    caseId: string,
    payload: { doctorDiagnosis: string; doctorNotes: string; status: CaseStatus; reviewerName: string; aiFeedback?: AiFeedback },
  ) =>
    updateCase(
      caseId,
      (c) => ({
        ...c,
        doctorDiagnosis: payload.doctorDiagnosis,
        doctorNotes: payload.doctorNotes,
        status: payload.status,
        aiFeedback: payload.aiFeedback,
        reviewedAt: formatNow(),
      }),
      {
        actor: payload.reviewerName,
        actorRole: "doctor",
        action: `Updated clinical review (${payload.status.replaceAll("_", " ")})`,
        severity: payload.status === "follow_up_required" ? "warning" : "info",
      },
    ),

  askPatient: (caseId: string, message: string, doctorName: string) =>
    updateCase(caseId, (c) => ({ ...c, infoRequests: [...(c.infoRequests ?? []), { message, askedAt: formatNow() }] }), {
      actor: doctorName,
      actorRole: "doctor",
      action: "Asked the patient for more information",
      severity: "info",
    }),

  /** Answers the latest open question on a case. */
  replyToDoctor: (caseId: string, reply: string, patientName: string, replyImageUrl?: string) =>
    updateCase(
      caseId,
      (c) => ({
        ...c,
        infoRequests: c.infoRequests?.map((r, i, all) =>
          i === all.length - 1 && !r.repliedAt ? { ...r, reply, replyImageUrl, repliedAt: formatNow() } : r,
        ),
      }),
      { actor: patientName, actorRole: "user", action: "Replied to the doctor's question", severity: "info" },
    ),

  askSecondOpinion: (caseId: string, doctor: { id: string; name: string }, question: string, askedBy: string) =>
    updateCase(
      caseId,
      (c) => ({ ...c, secondOpinion: { doctorId: doctor.id, doctorName: doctor.name, question, askedAt: formatNow() } }),
      { actor: askedBy, actorRole: "doctor", action: `Shared case with ${doctor.name} for a second opinion (patient consent confirmed)`, severity: "info" },
    ),

  replySecondOpinion: (caseId: string, reply: string, doctorName: string) =>
    updateCase(
      caseId,
      (c) => (c.secondOpinion ? { ...c, secondOpinion: { ...c.secondOpinion, reply, repliedAt: formatNow() } } : c),
      { actor: doctorName, actorRole: "doctor", action: "Gave a second opinion", severity: "info" },
    ),

  recordLabResult: (caseId: string, code: LesionClassCode, doctorName: string) =>
    updateCase(caseId, (c) => ({ ...c, labResult: { code, recordedAt: formatNow() } }), {
      actor: doctorName,
      actorRole: "doctor",
      action: `Recorded biopsy result (${code})`,
      severity: code === "mel" || code === "bcc" ? "warning" : "info",
    }),

  markAlertsSeen: (keys: string[]) => {
    const fresh = keys.filter((k) => !getSnapshot().seenAlerts.includes(k));
    if (fresh.length) update((s) => ({ ...s, seenAlerts: [...s.seenAlerts, ...fresh] }));
  },

  registerDoctor: (doctor: { name: string; email: string; licenseNumber: string; licenseImage: string }) =>
    update((s) =>
      withLog(
        {
          ...s,
          users: [
            ...s.users,
            {
              ...doctor,
              id: `DOC-${201 + s.users.filter((u) => u.role === "doctor").length}`,
              role: "doctor",
              status: "pending_verification",
              specialty: "General Dermatology",
              casesCount: 0,
              joinedAt: formatNow().slice(0, 10),
            },
          ],
        },
        { actor: doctor.name, actorRole: "doctor", action: "Submitted a medical licence for verification", target: doctor.licenseNumber, severity: "info" },
      ),
    ),

  updateUserStatus: (userId: string, status: PlatformUser["status"]) =>
    update((s) =>
      withLog(
        { ...s, users: s.users.map((u) => (u.id === userId ? { ...u, status } : u)) },
        {
          actor: "Sarah Jenkins",
          actorRole: "admin",
          action: `Changed account status to ${status.replaceAll("_", " ")}`,
          target: s.users.find((u) => u.id === userId)?.name ?? userId,
          severity: status === "suspended" ? "warning" : "info",
        },
      ),
    ),

  updateModelPolicy: (updates: Partial<ModelMetrics>) =>
    update((s) =>
      withLog(
        { ...s, modelMetrics: { ...s.modelMetrics, ...updates } },
        {
          actor: "Sarah Jenkins",
          actorRole: "admin",
          action: "Updated AI triage threshold and escalation policy",
          target: "Model Policy",
          severity: "info",
        },
      ),
    ),

  /** Deletes everything saved in this browser and goes back to the sample cases. */
  resetDemo: () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {}
    state = INITIAL_STATE;
    notify();
  },
};

type PlatformContextValue = DemoState & typeof actions;

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const value = useMemo(() => ({ ...data, ...actions }), [data]);
  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return ctx;
}

export const ROLE_META: Record<
  UserRole,
  { label: string; title: string; href: string; accentClass: string }
> = {
  user: {
    label: "Patient",
    title: "Patient Screening Portal",
    href: "/dashboard/user",
    accentClass: "bg-teal-600 text-white",
  },
  doctor: {
    label: "Doctor",
    title: "Dermatologist Triage Portal",
    href: "/dashboard/doctor",
    accentClass: "bg-sky-700 text-white",
  },
  admin: {
    label: "Admin",
    title: "Clinical Operations & AI Admin",
    href: "/dashboard/admin",
    accentClass: "bg-slate-900 text-white",
  },
};
