"use client";

import React, { createContext, useContext, useState } from "react";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_LESION_CASES,
  INITIAL_MODEL_METRICS,
  INITIAL_USERS,
} from "@/data/mock-data";
import type {
  AiFeedback,
  AuditLogEntry,
  CaseStatus,
  LesionCase,
  ModelMetrics,
  PlatformUser,
  UserRole,
} from "@/types/lesion";

interface PlatformContextValue {
  cases: LesionCase[];
  users: PlatformUser[];
  modelMetrics: ModelMetrics;
  auditLogs: AuditLogEntry[];
  addLesionCase: (newCase: LesionCase) => void;
  submitDoctorReview: (
    caseId: string,
    payload: {
      doctorDiagnosis: string;
      doctorNotes: string;
      status: CaseStatus;
      reviewerName: string;
      aiFeedback: AiFeedback;
    }
  ) => void;
  updateUserStatus: (userId: string, status: PlatformUser["status"]) => void;
  updateModelPolicy: (updates: Partial<ModelMetrics>) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, "id" | "timestamp">) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function formatNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}`;
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [cases, setCases] = useState<LesionCase[]>(INITIAL_LESION_CASES);
  const [users, setUsers] = useState<PlatformUser[]>(INITIAL_USERS);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics>(INITIAL_MODEL_METRICS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const addAuditLog = (entry: Omit<AuditLogEntry, "id" | "timestamp">) => {
    setAuditLogs((prev) => [
      {
        ...entry,
        id: `LOG-${902 + prev.length}`,
        timestamp: formatNow(),
      },
      ...prev,
    ]);
  };

  const addLesionCase = (newCase: LesionCase) => {
    setCases((prev) => [newCase, ...prev]);
    addAuditLog({
      actor: newCase.modelVersion,
      actorRole: "system",
      action: `New scan classified as ${newCase.primaryLabel} (${newCase.confidenceScore.toFixed(
        1
      )}%)`,
      target: newCase.id,
      severity:
        newCase.riskLevel === "critical"
          ? "critical"
          : newCase.riskLevel === "high"
          ? "warning"
          : "info",
    });
  };

  const submitDoctorReview = (
    caseId: string,
    payload: {
      doctorDiagnosis: string;
      doctorNotes: string;
      status: CaseStatus;
      reviewerName: string;
      aiFeedback: AiFeedback;
    }
  ) => {
    setCases((prev) =>
      prev.map((item) =>
        item.id === caseId
          ? {
              ...item,
              doctorDiagnosis: payload.doctorDiagnosis,
              doctorNotes: payload.doctorNotes,
              status: payload.status,
              aiFeedback: payload.aiFeedback,
              reviewedAt: formatNow(),
            }
          : item
      )
    );
    addAuditLog({
      actor: payload.reviewerName,
      actorRole: "doctor",
      action: `Updated clinical review (${payload.status.replaceAll("_", " ")})`,
      target: caseId,
      severity: payload.status === "follow_up_required" ? "warning" : "info",
    });
  };

  const updateUserStatus = (userId: string, status: PlatformUser["status"]) => {
    let targetName = userId;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          targetName = u.name;
          return { ...u, status };
        }
        return u;
      })
    );
    addAuditLog({
      actor: "Sarah Jenkins",
      actorRole: "admin",
      action: `Changed account status to ${status.replaceAll("_", " ")}`,
      target: targetName,
      severity: status === "suspended" ? "warning" : "info",
    });
  };

  const updateModelPolicy = (updates: Partial<ModelMetrics>) => {
    setModelMetrics((prev) => ({ ...prev, ...updates }));
    addAuditLog({
      actor: "Sarah Jenkins",
      actorRole: "admin",
      action: "Updated AI triage threshold and escalation policy",
      target: "Model Policy",
      severity: "info",
    });
  };

  return (
    <PlatformContext.Provider
      value={{
        cases,
        users,
        modelMetrics,
        auditLogs,
        addLesionCase,
        submitDoctorReview,
        updateUserStatus,
        updateModelPolicy,
        addAuditLog,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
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
