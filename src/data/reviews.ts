/**
 * SAMPLE reviews for the landing page demo. These people are fictional.
 * Before launch, replace them with real reviews collected with the reviewer's
 * consent.
 */

type Bi = { en: string; bn: string };

export interface Review {
  id: string;
  name: Bi;
  /** Role and city, shown under the name. */
  meta: Bi;
  quote: Bi;
  rating: 1 | 2 | 3 | 4 | 5;
  /** Short outcome chip, e.g. what the person did next. */
  tag: Bi;
  /** Dermatologist reviews show the doctor's portrait (id from DERMATOLOGISTS). */
  doctorId?: string;
  /** Initials-avatar tint for non-doctor reviewers. */
  tint?: string;
}

export const REVIEWS: Review[] = [
  {
    id: "r-nusrat",
    name: { en: "Nusrat Jahan", bn: "নুসরাত জাহান" },
    meta: { en: "Teacher · Dhaka", bn: "শিক্ষক · ঢাকা" },
    quote: {
      en: "I'd been worrying about a mole on my shoulder for months. The photo tips got me a sharp picture on the first try, and the result told me plainly what to do next.",
      bn: "কাঁধের একটা তিল নিয়ে মাসের পর মাস দুশ্চিন্তায় ছিলাম। ছবি তোলার টিপসে প্রথমবারেই পরিষ্কার ছবি পেয়েছি, আর ফলাফল সহজ ভাষায় বলে দিয়েছে এরপর কী করতে হবে।",
    },
    rating: 5,
    tag: { en: "Monitoring at home", bn: "বাসায় পর্যবেক্ষণ" },
    tint: "from-[#2f9bff] to-[#0b5fc0]",
  },
  {
    id: "r-rahman",
    name: { en: "Dr. Nadia Rahman", bn: "ডা. নাদিয়া রহমান" },
    meta: { en: "Dermatologist · FCPS", bn: "চর্মরোগ বিশেষজ্ঞ · এফসিপিএস" },
    quote: {
      en: "Patients arrive with dated photos and their ABCDE answers already filled in. It saves the first ten minutes of every consult, and the app never pretends to diagnose.",
      bn: "রোগীরা তারিখসহ ছবি আর ABCDE উত্তর নিয়েই আসেন। প্রতিটি পরামর্শের প্রথম দশ মিনিট বাঁচে, আর অ্যাপটি কখনো রোগ নির্ণয়ের ভান করে না।",
    },
    rating: 5,
    tag: { en: "Verified dermatologist", bn: "যাচাইকৃত বিশেষজ্ঞ" },
    doctorId: "doc-rahman",
  },
  {
    id: "r-arif",
    name: { en: "Arif Hossain", bn: "আরিফ হোসেন" },
    meta: { en: "Software engineer · Chattogram", bn: "সফটওয়্যার প্রকৌশলী · চট্টগ্রাম" },
    quote: {
      en: "The body map is the part I use most. I re-scan the spot on my back every three months and can see at a glance that nothing has changed.",
      bn: "বডি ম্যাপটাই সবচেয়ে বেশি ব্যবহার করি। পিঠের দাগটা প্রতি তিন মাসে আবার স্ক্যান করি, এক নজরেই বুঝি কিছু বদলায়নি।",
    },
    rating: 5,
    tag: { en: "Tracking 3 spots", bn: "৩টি দাগ ট্র্যাকিং" },
    tint: "from-[#14b8a6] to-[#0f766e]",
  },
  {
    id: "r-farhana",
    name: { en: "Farhana Akter", bn: "ফারহানা আক্তার" },
    meta: { en: "Mother of two · Sylhet", bn: "দুই সন্তানের মা · সিলেট" },
    quote: {
      en: "Everything is in Bangla, so my mother could use it too. When the check said to see a doctor within weeks, booking and sharing the report took a minute.",
      bn: "সবকিছু বাংলায়, তাই আমার মা-ও ব্যবহার করতে পেরেছেন। যখন কয়েক সপ্তাহের মধ্যে ডাক্তার দেখাতে বলল, অ্যাপয়েন্টমেন্ট আর রিপোর্ট শেয়ার করতে এক মিনিট লেগেছে।",
    },
    rating: 5,
    tag: { en: "Booked a dermatologist", bn: "বিশেষজ্ঞের অ্যাপয়েন্টমেন্ট" },
    tint: "from-[#f472b6] to-[#be185d]",
  },
  {
    id: "r-lin",
    name: { en: "Dr. Maya Lin", bn: "ডা. মায়া লিন" },
    meta: { en: "Dermatologist · MD", bn: "চর্মরোগ বিশেষজ্ঞ · এমডি" },
    quote: {
      en: "The consent-based sharing is done right: I see only what the patient chose to send, and the link expires on its own.",
      bn: "সম্মতি-ভিত্তিক শেয়ারিং ঠিকভাবে করা হয়েছে: রোগী যা পাঠাতে চান শুধু সেটুকুই দেখি, আর লিংকের মেয়াদ নিজে থেকেই শেষ হয়।",
    },
    rating: 5,
    tag: { en: "Verified dermatologist", bn: "যাচাইকৃত বিশেষজ্ঞ" },
    doctorId: "doc-lin",
  },
  {
    id: "r-tanvir",
    name: { en: "Tanvir Ahmed", bn: "তানভীর আহমেদ" },
    meta: { en: "University student · Rajshahi", bn: "বিশ্ববিদ্যালয় শিক্ষার্থী · রাজশাহী" },
    quote: {
      en: "I liked that it asked me to retake the photo when the light was bad instead of guessing. The second scan took twenty seconds.",
      bn: "আলো খারাপ থাকায় অনুমান না করে আবার ছবি তুলতে বলেছে, এটা ভালো লেগেছে। দ্বিতীয় স্ক্যানে বিশ সেকেন্ড লেগেছে।",
    },
    rating: 4,
    tag: { en: "Retook in daylight", bn: "দিনের আলোয় আবার তোলা" },
    tint: "from-[#f59e0b] to-[#c2410c]",
  },
  {
    id: "r-sadia",
    name: { en: "Sadia Islam", bn: "সাদিয়া ইসলাম" },
    meta: { en: "Nurse · Khulna", bn: "নার্স · খুলনা" },
    quote: {
      en: "Clear about its limits, which is exactly what I want from a health app. The ABCDE guide is the one I now send to friends.",
      bn: "নিজের সীমাবদ্ধতা নিয়ে স্পষ্ট, একটি স্বাস্থ্য অ্যাপের কাছে ঠিক এটাই চাই। ABCDE গাইডটা এখন বন্ধুদের পাঠাই।",
    },
    rating: 5,
    tag: { en: "Uses the ABCDE guide", bn: "ABCDE গাইড ব্যবহার করেন" },
    tint: "from-[#8b5cf6] to-[#5b21b6]",
  },
  {
    id: "r-imran",
    name: { en: "Imran Chowdhury", bn: "ইমরান চৌধুরী" },
    meta: { en: "Farmer · Bogura", bn: "কৃষক · বগুড়া" },
    quote: {
      en: "I work in the sun all day. Now I check my arms once a month, and the reminder makes sure I don't forget.",
      bn: "সারাদিন রোদে কাজ করি। এখন মাসে একবার হাত পরীক্ষা করি, আর রিমাইন্ডার থাকায় ভুলে যাই না।",
    },
    rating: 5,
    tag: { en: "Monthly reminders", bn: "মাসিক রিমাইন্ডার" },
    tint: "from-[#22c55e] to-[#15803d]",
  },
];
