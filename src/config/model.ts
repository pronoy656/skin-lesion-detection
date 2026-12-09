export type LesionConcernLevel = "low" | "high";

export type LesionClassId =
  | "nv"
  | "bkl"
  | "df"
  | "vasc"
  | "akiec"
  | "bcc"
  | "mel";

export interface LesionClassDefinition {
  id: LesionClassId;
  technicalName: string;
  patientName: string;
  patientNameBn: string;
  shortDescription: string;
  shortDescriptionBn: string;
  concernLevel: LesionConcernLevel;
}

export const LESION_CLASSES: Record<LesionClassId, LesionClassDefinition> = {
  nv: {
    id: "nv",
    technicalName: "Melanocytic nevus",
    patientName: "Common Mole (Melanocytic Nevus)",
    patientNameBn: "সাধারণ তিল (মেলানোসাইটিক নেভাস)",
    shortDescription:
      "A common, typically harmless collection of pigment-producing cells with even borders and uniform color.",
    shortDescriptionBn:
      "রঞ্জক কোষের একটি সাধারণ ও বেশিরভাগ ক্ষেত্রে নিরীহ সমষ্টি, যার কিনারা সাধারণত মসৃণ ও রঙ সমান থাকে।",
    concernLevel: "low",
  },
  bkl: {
    id: "bkl",
    technicalName: "Benign keratosis-like lesion",
    patientName: "Benign Keratosis (Sun Spot / Seborrheic)",
    patientNameBn: "বিনাইন কেরাটোসিস (সৌম্য ত্বকের দাগ)",
    shortDescription:
      "Non-cancerous surface skin growths such as seborrheic keratoses or solar lentigines.",
    shortDescriptionBn:
      "ত্বকের উপরিভাগের ক্যান্সারবিহীন বৃদ্ধি, যেমন সেবোরিক কেরাটোসিস বা রোদের দাগ।",
    concernLevel: "low",
  },
  df: {
    id: "df",
    technicalName: "Dermatofibroma",
    patientName: "Dermatofibroma (Firm Skin Nodule)",
    patientNameBn: "ডার্মাটোফাইব্রোমা (ত্বকের ছোট শক্ত গুটি)",
    shortDescription:
      "A benign, firm fibrous bump under the skin, often appearing after a minor injury or insect bite.",
    shortDescriptionBn:
      "ত্বকের নিচে একটি নিরীহ শক্ত তন্তুময় গুটি, যা প্রায়ই ছোট আঘাত বা পোকার কামড়ের পর দেখা যায়।",
    concernLevel: "low",
  },
  vasc: {
    id: "vasc",
    technicalName: "Vascular lesion",
    patientName: "Vascular Spot (Cherry Angioma / Blood Vessel)",
    patientNameBn: "ভাস্কুলার দাগ (রক্তনালীর দাগ)",
    shortDescription:
      "Benign red or purple skin marks formed by small clusters of surface blood vessels.",
    shortDescriptionBn:
      "ত্বকের উপরিভাগের ক্ষুদ্র রক্তনালীর গুচ্ছ থেকে সৃষ্ট সাধারণ লাল বা বেগুনি দাগ।",
    concernLevel: "low",
  },
  akiec: {
    id: "akiec",
    technicalName: "Actinic keratosis / Bowen's disease",
    patientName: "Sun-Damaged Patch (Actinic Keratosis)",
    patientNameBn: "রোদে ক্ষতিগ্রস্ত ত্বক (অ্যাকটিনিক কেরাটোসিস)",
    shortDescription:
      "A rough, scaly pre-cancerous patch caused by long-term sun exposure that should be checked by a doctor.",
    shortDescriptionBn:
      "দীর্ঘদিন রোদের কারণে সৃষ্ট খসখসে প্রাক-ক্যান্সার দাগ, যা চিকিৎসকের মাধ্যমে পরীক্ষা করা উচিত।",
    concernLevel: "high",
  },
  bcc: {
    id: "bcc",
    technicalName: "Basal cell carcinoma",
    patientName: "Basal Cell Carcinoma (Possible)",
    patientNameBn: "বেসাল সেল কার্সিনোমা (সম্ভাব্য)",
    shortDescription:
      "A slow-growing form of skin cancer that often appears as a pearly bump or non-healing sore and needs clinical care.",
    shortDescriptionBn:
      "ধীরে বর্ধনশীল এক ধরনের ত্বকের ক্যান্সার, যা মুক্তার মতো গুটি বা না শুকানো ঘা হিসেবে দেখা দিতে পারে।",
    concernLevel: "high",
  },
  mel: {
    id: "mel",
    technicalName: "Melanoma",
    patientName: "Melanoma (High-Priority Concern)",
    patientNameBn: "মেলানোমা (উচ্চ-গুরুত্বপূর্ণ পর্যবেক্ষণ)",
    shortDescription:
      "A serious form of pigment-cell skin cancer where early evaluation by a dermatologist makes a critical difference.",
    shortDescriptionBn:
      "ত্বকের রঞ্জক কোষের একটি গুরুতর সমস্যা, যেখানে দ্রুত চর্মরোগ বিশেষজ্ঞের পরামর্শ অত্যন্ত গুরুত্বপূর্ণ।",
    concernLevel: "high",
  },
};

export const HIGH_CONCERN_CLASSES: ReadonlySet<LesionClassId> = new Set(
  (Object.values(LESION_CLASSES) as LesionClassDefinition[])
    .filter((c) => c.concernLevel === "high")
    .map((c) => c.id)
);

export const MODEL_CONFIG = {
  modelName: "DermaCompanion-ViT",
  version: "v2.4.0-preview",
  releaseDate: "2026-10-15",
  confidenceThreshold: 0.6,
  supportedClassCount: Object.keys(LESION_CLASSES).length,
  /** Clearly marked placeholder metrics until live clinical validation figures are plugged in. */
  statsPlaceholders: {
    isPlaceholder: true,
    sensitivityPlaceholder: "Placeholder — pending clinical validation",
    datasetInfo: "HAM10000 / ISIC-style 7-class research taxonomy (reference baseline)",
    verifiedDermatologistsCount: "Demo cohort (seeded)",
  },
  knownLimitations: {
    en: [
      "May be less accurate on darker skin tones (Fitzpatrick V–VI) due to dataset under-representation.",
      "Not trained on nail, mucosal, eye, or dense scalp lesions.",
      "Cannot detect skin conditions outside the 7 supported lesion classes.",
      "Image quality (blur, poor lighting, filters) directly reduces reliability.",
    ],
    bn: [
      "ডেটাসেটে পর্যাপ্ত প্রতিনিধিত্বের অভাবে গাঢ় ত্বকের রঙে (Fitzpatrick V–VI) নির্ভুলতা কম হতে পারে।",
      "নখ, মুখের ভেতরের অংশ, চোখ বা ঘন চুলের নিচের দাগের জন্য প্রশিক্ষিত নয়।",
      "সমর্থিত ৭টি শ্রেণির বাইরের কোনো চর্মরোগ শনাক্ত করতে পারে না।",
      "ছবি ঝাপসা, অন্ধকার বা ফিল্টারযুক্ত হলে ফলাফলের নির্ভরযোগ্যতা কমে যায়।",
    ],
  },
} as const;
