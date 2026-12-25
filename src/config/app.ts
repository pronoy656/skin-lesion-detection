export const APP_CONFIG = {
  /** Change this single value to rename the entire product across UI, metadata, and PDF reports. */
  name: "DermaScan AI",
  tagline: "Your skin health companion — Scan · Track · Learn · Consult",
  taglineBn: "আপনার ত্বকের স্বাস্থ্য সঙ্গী — স্ক্যান · ট্র্যাক · জানুন · পরামর্শ নিন",
  description:
    "AI-powered skin lesion companion for tracking spots over time, learning ABCDE signs, and connecting with verified dermatologists.",
  supportEmail: "support@dermascan-companion.example",
  aiMode: (process.env.AI_MODE as "mock" | "live" | undefined) ?? "mock",
  defaultLocale: "bn" as const,
  supportedLocales: ["en", "bn"] as const,
  disclaimer: {
    en: "This is an AI-generated analysis, not a medical diagnosis. Always consult a qualified dermatologist.",
    bn: "এটি একটি এআই-ভিত্তিক বিশ্লেষণ, কোনো চিকিৎসাগত রোগ নির্ণয় নয়। সর্বদা একজন যোগ্য চর্মরোগ বিশেষজ্ঞের পরামর্শ নিন।",
  },
  urgentCareNotice: {
    en: "If a spot is bleeding, growing fast, or you feel unwell, seek medical care promptly.",
    bn: "কোনো তিল বা দাগ থেকে রক্তপাত হলে, দ্রুত বড় হলে, বা অসুস্থ বোধ করলে অবিলম্বে চিকিৎসকের শরণাপন্ন হোন।",
  },
} as const;

/** Pages written for doctors: their navbar and footer lead to the doctor desk, not the skin check. */
export const isDoctorPage = (pathname: string) => pathname === "/" || pathname.startsWith("/for-dermatologists");

export type AppLocale = (typeof APP_CONFIG.supportedLocales)[number];

/** Transition type a language switch carries; the root layout crossfades on it. */
export const LOCALE_TRANSITION = "locale-switch";
