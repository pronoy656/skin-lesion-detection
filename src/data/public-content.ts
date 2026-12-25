import type { LesionClassId } from "@/config/model";

export interface KnowledgeArticle {
  slug: string;
  title: string;
  titleBn: string;
  excerpt: string;
  excerptBn: string;
  category: "Moles" | "Skin Cancer" | "Sun Safety" | "Self-Exam" | "Skin Types";
  readingMinutes: number;
  publishedAt: string;
  author: string;
  sections: {
    id: string;
    heading: string;
    body: string;
  }[];
}

export interface DermatologistPublic {
  id: string;
  name: string;
  credentials: string;
  specialty: string;
  district: "Dhaka" | "Chattogram" | "Sylhet" | "Remote";
  clinic: string;
  experienceYears: number;
  languages: ("English" | "বাংলা")[];
  modes: ("Online" | "In-person")[];
  verified: boolean;
  bio: string;
  nextAvailable: string;
  focusAreas: string[];
  avatarBg: string;
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    slug: "understanding-common-moles-vs-atypical-spots",
    title: "Understanding Common Moles vs. Atypical Spots",
    titleBn: "সাধারণ তিল বনাম অস্বাভাবিক দাগ চেনার উপায়",
    excerpt:
      "Most moles stay stable for years. Learn the subtle visual cues dermatologists look for during routine skin exams.",
    excerptBn:
      "অধিকাংশ তিল বহু বছর একই রকম থাকে। নিয়মিত পরীক্ষায় চিকিৎসকরা কোন লক্ষণগুলো দেখেন তা জানুন।",
    category: "Moles",
    readingMinutes: 4,
    publishedAt: "2026-11-18",
    author: "Dr. Aris Thorne, MD",
    sections: [
      {
        id: "what-makes-a-mole-typical",
        heading: "What makes a mole typical?",
        body: "Typical melanocytic nevi are usually under 6 millimeters wide, round or oval, with a uniform tan or brown color and a crisp, predictable border. Once they appear in childhood or early adulthood, they tend to stay consistent.",
      },
      {
        id: "when-to-track-changes",
        heading: "When should you track a spot over time?",
        body: "Even harmless-looking spots can evolve. Taking a well-lit photo every 3 months with a small coin or millimeter ruler beside it gives both you and a dermatologist an objective baseline to spot gradual shifts.",
      },
      {
        id: "ugly-duckling-sign",
        heading: "The 'ugly duckling' sign",
        body: "Dermatologists often look for the single spot that stands out from all the others on your body — darker, lighter, larger, or changing differently from its neighbors. Any new spot after age 30 also deserves a closer look.",
      },
    ],
  },
  {
    slug: "how-to-take-clear-skin-photos-at-home",
    title: "How to Take Clear Skin Photos for AI & Doctor Review",
    titleBn: "ঘরে বসে স্পষ্ট ও সঠিক ত্বকের ছবি তোলার নিয়ম",
    excerpt:
      "Lighting, distance, and focus determine whether an AI companion or teledermatologist can evaluate a spot reliably.",
    excerptBn:
      "আলো, দূরত্ব ও ফোকাস ঠিক থাকলে এআই এবং চর্মরোগ বিশেষজ্ঞ উভয়েই সঠিকভাবে দাগ পর্যবেক্ষণ করতে পারেন।",
    category: "Self-Exam",
    readingMinutes: 3,
    publishedAt: "2026-11-10",
    author: "Dr. Maya Lin, MD",
    sections: [
      {
        id: "lighting-matters",
        heading: "Use soft, indirect daylight",
        body: "Stand near a bright window without harsh direct sunbeams or camera flash glare. Avoid yellow indoor bulbs that distort subtle pink or brown pigment tones.",
      },
      {
        id: "distance-and-scale",
        heading: "Hold 10–15 cm away and include scale",
        body: "Keep the camera parallel to the skin 10–15 cm away, tap the screen to lock focus on the lesion, and place a small coin or millimeter ruler beside the spot without touching it.",
      },
      {
        id: "skip-filters-and-zoom",
        heading: "Never use beauty filters or digital zoom",
        body: "Phone smoothing filters erase fine pigment networks and border details. Move the phone closer until it focuses cleanly instead of pinching to zoom.",
      },
    ],
  },
  {
    slug: "sun-protection-across-fitzpatrick-skin-types",
    title: "Sun Safety Across All Skin Tones (Fitzpatrick I–VI)",
    titleBn: "সব ধরনের ত্বকের রঙের জন্য রোদ থেকে সুরক্ষা",
    excerpt:
      "Melanin provides partial UV buffering, not immunity. Understand UV index habits and hidden sun-exposure zones.",
    excerptBn:
      "ত্বকে মেলানিন থাকলে ইউভি রশ্মির ক্ষতি কিছুটা কমে, তবে সম্পূর্ণ সুরক্ষা দেয় না। সঠিক সূর্য-সুরক্ষা জানুন।",
    category: "Sun Safety",
    readingMinutes: 5,
    publishedAt: "2026-10-28",
    author: "Dr. Nadia Rahman, FCPS",
    sections: [
      {
        id: "why-every-skin-tone-needs-uv-care",
        heading: "Why every skin tone benefits from UV protection",
        body: "While darker skin tones (Fitzpatrick IV–VI) burn less easily, cumulative UV exposure still drives actinic damage, hyperpigmentation, and late-diagnosed skin cancers on palms, soles, and nail beds.",
      },
      {
        id: "practical-daily-habits",
        heading: "Practical habits when UV index exceeds 3",
        body: "Use broad-spectrum SPF 30+ on face, neck, ears, and backs of hands, seek shade during peak midday hours (10 AM–3 PM), and pair sunscreen with UPF hats or lightweight long sleeves.",
      },
    ],
  },
  {
    slug: "recognizing-early-basal-cell-and-actinic-signs",
    title: "Recognizing Early Sun-Damaged & Basal Cell Signs",
    titleBn: "রোদে ক্ষতিগ্রস্ত ত্বক ও প্রাথমিক বেসাল সেল লক্ষণ চেনা",
    excerpt:
      "Not every concerning spot is dark brown. Pearly bumps, scaly rough patches, and non-healing sores need evaluation.",
    excerptBn:
      "সব ঝুঁকিপূর্ণ দাগই কালো বা গাঢ় হয় না। মুক্তার মতো গুটি, খসখসে দাগ বা না শুকানো ঘা সম্পর্কে জানুন।",
    category: "Skin Cancer",
    readingMinutes: 5,
    publishedAt: "2026-10-14",
    author: "Dr. Aris Thorne, MD",
    sections: [
      {
        id: "actinic-keratosis-feel",
        heading: "Rough patches you feel before you see",
        body: "Actinic keratosis often feels like a tiny patch of dry sandpaper on sun-exposed areas such as the forehead, scalp, ears, or forearms. Early treatment prevents progression.",
      },
      {
        id: "non-healing-pearly-bumps",
        heading: "Non-healing sores or pearly edges",
        body: "Basal cell carcinoma frequently appears as a shiny, translucent bump with tiny visible blood vessels or a small scabbed sore that bleeds, crusts, and returns in the exact same spot.",
      },
    ],
  },
  {
    slug: "skin-types-and-melanoma-on-darker-skin",
    title: "Skin Types & Detecting Lesions on Darker Skin",
    titleBn: "ত্বকের ধরন ও গাঢ় ত্বকে তিল-দাগ পর্যবেক্ষণ",
    excerpt:
      "Where to check regularly — including palms, soles, and under nails — and why AI tools have known skin-tone limits.",
    excerptBn:
      "তালু, পায়ের তলা ও নখের নিচের অংশ কেন নিয়মিত পরীক্ষা করা জরুরি এবং এআই টুলের সীমাবদ্ধতা জানুন।",
    category: "Skin Types",
    readingMinutes: 4,
    publishedAt: "2026-10-02",
    author: "Dr. Maya Lin, MD",
    sections: [
      {
        id: "acral-areas-matter",
        heading: "Check palms, soles, and nail bands",
        body: "In medium to darker skin tones, serious pigmented lesions occur more frequently on low-sun areas like the soles of the feet, palms, and nail matrix. Include these regions in monthly self-exams.",
      },
      {
        id: "ai-fairness-transparency",
        heading: "Understanding AI dataset limits",
        body: "Most public dermoscopy datasets contain fewer Fitzpatrick V–VI examples. Always treat any new or changing spot on darker skin with low-threshold dermatologist follow-up regardless of AI score.",
      },
    ],
  },
];

export const DERMATOLOGISTS: DermatologistPublic[] = [
  {
    id: "doc-thorne",
    name: "Dr. Aris Thorne, MD",
    credentials: "Board-Certified Dermatologist • Dermoscopic Oncology",
    specialty: "Pigmented Lesions & Dermoscopy",
    district: "Remote",
    clinic: "DermaScan Partner Teledermatology Network",
    experienceYears: 14,
    languages: ["English"],
    modes: ["Online"],
    verified: true,
    bio: "Specializes in digital dermoscopy, sequential mole mapping, and early detection of atypical melanocytic lesions.",
    nextAvailable: "Today, 4:30 PM",
    focusAreas: ["Melanoma screening", "Sequential mole mapping", "Digital dermoscopy"],
    avatarBg: "bg-[#0F766E] text-white",
  },
  {
    id: "doc-rahman",
    name: "Dr. Nadia Rahman, FCPS",
    credentials: "FCPS (Dermatology & Venereology) • Clinical Consultant",
    specialty: "General & Pigmentary Dermatology",
    district: "Dhaka",
    clinic: "Dhanmondi Skin & Laser Care, Dhaka",
    experienceYears: 11,
    languages: ["বাংলা", "English"],
    modes: ["Online", "In-person"],
    verified: true,
    bio: "Consultant dermatologist focused on Fitzpatrick III–V skin types, actinic sun damage, and bilingual patient education.",
    nextAvailable: "Tomorrow, 11:00 AM",
    focusAreas: ["Skin tone dermatology", "Actinic keratosis", "Preventive skin checks"],
    avatarBg: "bg-[#115E59] text-white",
  },
  {
    id: "doc-lin",
    name: "Dr. Maya Lin, MD",
    credentials: "MD Dermatology • Mohs & Cutaneous Surgery Fellow",
    specialty: "Non-Melanoma Skin Cancer & Biopsy",
    district: "Dhaka",
    clinic: "Gulshan Clinical Dermatology Center",
    experienceYears: 9,
    languages: ["English"],
    modes: ["Online", "In-person"],
    verified: true,
    bio: "Focuses on basal cell carcinoma, actinic keratosis, and guiding patients clearly from remote triage to in-clinic biopsy when needed.",
    nextAvailable: "Tomorrow, 3:00 PM",
    focusAreas: ["Basal cell carcinoma", "Cryotherapy", "Biopsy triage"],
    avatarBg: "bg-[#0B1B2B] text-white",
  },
  {
    id: "doc-chowdhury",
    name: "Dr. Tanvir Chowdhury, MBBS, DDV",
    credentials: "DDV (Dermatology) • Senior Clinical Specialist",
    specialty: "Clinical & Preventive Dermatology",
    district: "Chattogram",
    clinic: "Panchlaish Skin & Wellness Clinic, Chattogram",
    experienceYears: 13,
    languages: ["বাংলা", "English"],
    modes: ["In-person", "Online"],
    verified: true,
    bio: "Provides accessible skin lesion assessments, family skin checks, and sun-protection care across Chattogram and remotely.",
    nextAvailable: "Thu, 10:30 AM",
    focusAreas: ["Family skin screening", "Sun damage", "Benign vs atypical moles"],
    avatarBg: "bg-[#D97706] text-white",
  },
  {
    id: "doc-karim",
    name: "Dr. Farhana Karim, MD",
    credentials: "MD (Dermatology) • Pediatric & Adult Skin Care",
    specialty: "Pediatric & Family Mole Monitoring",
    district: "Sylhet",
    clinic: "Zindabazar Dermatology Associates, Sylhet",
    experienceYears: 8,
    languages: ["বাংলা", "English"],
    modes: ["Online", "In-person"],
    verified: true,
    bio: "Helps families track changing moles calmly over time with clear follow-up schedules and gentle clinical guidance.",
    nextAvailable: "Fri, 5:00 PM",
    focusAreas: ["Pediatric moles", "Routine skin checks", "Tele-triage"],
    avatarBg: "bg-[#0F766E] text-white",
  },
];

export const SAMPLE_GUEST_SCAN_PRESETS: {
  id: string;
  /** real CC-0 photo, see public/images/lesions/CREDITS.md */
  imageUrl: string;
  label: string;
  lesionClass: LesionClassId;
  confidence: number;
  seed: number;
  quality: "good" | "acceptable" | "poor";
}[] = [
  {
    id: "guest-nv",
    imageUrl: "/images/lesions/ISIC_0000186.webp",
    label: "Uniform tan mole",
    lesionClass: "nv",
    confidence: 0.88,
    seed: 3,
    quality: "good",
  },
  {
    id: "guest-akiec",
    imageUrl: "/images/lesions/ISIC_0011650.webp",
    label: "Scaly sun-damaged patch",
    lesionClass: "akiec",
    confidence: 0.74,
    seed: 7,
    quality: "good",
  },
  {
    id: "guest-low",
    imageUrl: "/images/lesions/ISIC_0011647-blurred.webp",
    label: "Blurry / low-confidence photo",
    lesionClass: "bkl",
    confidence: 0.46,
    seed: 9,
    quality: "acceptable",
  },
];
