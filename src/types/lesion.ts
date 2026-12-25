export type UserRole = "user" | "doctor" | "admin";

export type RiskLevel = "low" | "moderate" | "high" | "critical";

export type CaseStatus =
  | "pending_ai"
  | "awaiting_review"
  | "reviewed"
  | "follow_up_required";

/** The doctor's own verdict on the AI's top match. */
export type AiFeedback = "agree" | "disagree" | "uncertain";

export type LesionClassCode =
  | "nv"
  | "mel"
  | "bkl"
  | "bcc"
  | "akiec"
  | "vasc"
  | "df";

export interface DifferentialPrediction {
  code: LesionClassCode;
  label: string;
  probability: number; // 0-100
}

export interface ABCDEAssessment {
  asymmetry: "Not assessed" | "Symmetric" | "Slightly Asymmetric" | "Asymmetric";
  border: "Not assessed" | "Regular" | "Slightly Irregular" | "Irregular / Notched";
  color: "Not assessed" | "Uniform Tan/Brown" | "Two-Tone" | "Multicolored / Dark";
  diameterMm: number;
  evolving: boolean;
}

/** A doctor's question to the patient, and the answer once it arrives. */
export interface InfoRequest {
  message: string;
  askedAt: string;
  reply?: string;
  replyImageUrl?: string;
  repliedAt?: string;
}

export interface SecondOpinion {
  doctorId: string;
  doctorName: string;
  question: string;
  askedAt: string;
  reply?: string;
  repliedAt?: string;
}

export interface LesionCase {
  id: string;
  /** Set for uploaded photos: no AI looked at them, so the AI fields below are only placeholders. */
  notAnalysed?: boolean;
  patientId: string;
  patientName: string;
  patientAge: number;
  bodyLocation: string;
  uploadedAt: string;
  imageUrl?: string;
  lesionVisualSeed: number;
  primaryClass: LesionClassCode;
  primaryLabel: string;
  confidenceScore: number; // 0-100
  differentials: DifferentialPrediction[];
  riskLevel: RiskLevel;
  status: CaseStatus;
  symptoms: string[];
  abcde: ABCDEAssessment;
  assignedDoctorId: string;
  assignedDoctorName: string;
  doctorDiagnosis?: string;
  doctorNotes?: string;
  aiFeedback?: AiFeedback;
  reviewedAt?: string;
  infoRequests?: InfoRequest[];
  secondOpinion?: SecondOpinion;
  /** Final biopsy (histopathology) result. */
  labResult?: { code: LesionClassCode; recordedAt: string };
  modelVersion: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "active" | "pending_verification" | "suspended";
  specialty?: string;
  licenseNumber?: string;
  licenseImage?: string;
  casesCount: number;
  joinedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: UserRole | "system";
  action: string;
  target: string;
  severity: "info" | "warning" | "critical";
}

export interface ModelMetrics {
  version: string;
  architecture: string;
  dataset: string;
  sensitivity: number;
  specificity: number;
  aucRoc: number;
  avgInferenceMs: number;
  highRiskThreshold: number;
  autoEscalateMelanoma: boolean;
}
