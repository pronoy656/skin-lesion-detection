import { HIGH_CONCERN_CLASSES, LESION_CLASSES, MODEL_CONFIG, type LesionClassId } from "@/config/model";
import type { TriageLevel } from "@/components/ui/status-badge";

export interface TriageInput {
  imageValid: boolean;
  predictedClass: LesionClassId;
  confidence: number; // 0 to 1
  abcdePositiveCount: number; // 0 to 5
  hasRedFlags: boolean;
  changePercent?: number;
  colorOrBorderChanged?: boolean;
  confidenceThreshold?: number;
}

export interface TriageResult {
  level: TriageLevel;
  label: string;
  message: string;
  reasons: string[];
}

/**
 * Pure rule-based Next Step recommendation engine.
 * Combines AI confidence, class concern level, ABCDE answers, red flags, and change history.
 */
export function evaluateTriage(input: TriageInput): TriageResult {
  const threshold = input.confidenceThreshold ?? MODEL_CONFIG.confidenceThreshold;
  const reasons: string[] = [];

  if (!input.imageValid || input.confidence < threshold) {
    if (!input.imageValid) {
      reasons.push("The uploaded photo did not pass skin/image quality validation.");
    } else {
      reasons.push(
        `Top model confidence (${Math.round(input.confidence * 100)}%) is below the ${Math.round(
          threshold * 100
        )}% clarity threshold.`
      );
    }
    return {
      level: "uncertain",
      label: "Retake or Consult",
      message:
        "We couldn't analyze this clearly. Retake the photo in bright even light or consult a dermatologist.",
      reasons,
    };
  }

  if (input.hasRedFlags) {
    reasons.push("You reported at least one red-flag symptom (bleeding, rapid growth, pain, or new spot after 30).");
    return {
      level: "see_doctor",
      label: "See a Dermatologist Soon",
      message: "Please consult a dermatologist soon and share this summary with them.",
      reasons,
    };
  }

  if (HIGH_CONCERN_CLASSES.has(input.predictedClass)) {
    reasons.push(
      `The top AI match (${LESION_CLASSES[input.predictedClass].patientName}) belongs to a high-priority review category.`
    );
    return {
      level: "see_doctor",
      label: "See a Dermatologist Soon",
      message: "Please consult a dermatologist soon. Share this report with them.",
      reasons,
    };
  }

  if ((input.changePercent ?? 0) > 20 || input.colorOrBorderChanged) {
    reasons.push("Noticeable size (>20%), color, or border change was noted since the previous photo.");
    return {
      level: "see_doctor",
      label: "See a Dermatologist Soon",
      message: "Tracked changes warrant an in-person dermatologist check.",
      reasons,
    };
  }

  if (input.abcdePositiveCount >= 2) {
    reasons.push(`${input.abcdePositiveCount} ABCDE self-check signs were marked positive.`);
    return {
      level: "check_soon",
      label: "Check Within a Few Weeks",
      message: "Some features are worth a professional look. Book a consultation.",
      reasons,
    };
  }

  reasons.push(
    `Confidence (${Math.round(input.confidence * 100)}%) meets clarity threshold with low-concern features and no red flags.`
  );
  return {
    level: "monitor",
    label: "Monitor at Home",
    message: "No concerning signs detected. Check again in 3 months.",
    reasons,
  };
}
