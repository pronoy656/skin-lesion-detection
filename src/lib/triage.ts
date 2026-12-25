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
 * Next step for a photo no AI has looked at. Uses only the person's own answers,
 * and never says "monitor at home": without analysis we can't call a spot safe.
 */
export function triageFromAnswers(abcdePositiveCount: number, hasRedFlags: boolean, bn: boolean): TriageResult {
  if (hasRedFlags)
    return {
      level: "see_doctor",
      label: bn ? "দ্রুত চর্মরোগ বিশেষজ্ঞ দেখান" : "See a dermatologist soon",
      message: bn ? "আপনি একটি জরুরি লক্ষণ জানিয়েছেন। দেরি না করে ডাক্তার দেখান।" : "You reported a red-flag symptom. Please don't wait to have it checked.",
      reasons: [bn ? "আপনি অন্তত একটি জরুরি লক্ষণ বেছেছেন।" : "You marked at least one red-flag symptom."],
    };
  if (abcdePositiveCount >= 2)
    return {
      level: "check_soon",
      label: bn ? "কয়েক সপ্তাহের মধ্যে দেখান" : "Check within a few weeks",
      message: bn ? "আপনার জানানো লক্ষণগুলো বিশেষজ্ঞকে দেখানো উচিত।" : "The signs you noticed are worth a professional look.",
      reasons: [bn ? "আপনি দুই বা তার বেশি ABCDE লক্ষণ জানিয়েছেন।" : `You reported ${abcdePositiveCount} ABCDE signs.`],
    };
  return {
    level: "uncertain",
    label: bn ? "দাগটি নিরাপদ কি না বলা যাচ্ছে না" : "We can't say if this spot is safe",
    message: bn ? "চিন্তা থাকলে বা দাগ বদলালে চর্মরোগ বিশেষজ্ঞ দেখান।" : "If you're worried, or the spot changes, show it to a dermatologist.",
    reasons: [bn ? "ছবিটি বিশ্লেষণ হয়নি, আর শুধু উত্তর দিয়ে দাগ নিরাপদ বলা যায় না।" : "The photo was not analysed, and your answers alone can't show that a spot is safe."],
  };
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
