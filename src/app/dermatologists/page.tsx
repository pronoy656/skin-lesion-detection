"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { BadgeCheck, Calendar, FileText, Globe, Lock, MapPin, Search, Stethoscope, Video } from "lucide-react";
import type { AppLocale } from "@/config/app";
import { DERMATOLOGISTS } from "@/mocks/public-content";
import { DISTRICT_BN, DOCTOR_TEXT_BN, LANGUAGE_BN, MODE_BN } from "@/mocks/doctor-bn";
import { DoctorAvatar } from "@/components/home/DoctorAvatar";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

const DISTRICTS = ["All", "Dhaka", "Chattogram", "Sylhet", "Remote"] as const;
const MODES = ["All", "Online", "In-person"] as const;
const LANGUAGES = ["All", "বাংলা", "English"] as const;
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

function Chips<T extends string>({
  label,
  value,
  options,
  onChange,
  display,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  display: (v: T) => string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 w-full text-[13px] font-semibold text-[var(--muted)] sm:w-auto">{label}</span>
      {options.map((o) => {
        const on = value === o;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o)}
            className={cn(
              "h-9 cursor-pointer rounded-full border px-3.5 text-sm font-semibold transition-colors",
              on ? "border-[var(--primary-solid)] bg-[var(--primary-solid)] text-white" : "border-[var(--line-strong)] text-[var(--ink-2)] hover:border-[var(--ink-2)]"
            )}
          >
            {display(o)}
          </button>
        );
      })}
    </div>
  );
}

export default function DermatologistsPage() {
  const locale = useLocale() as AppLocale;
  const bn = locale === "bn";
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const [district, setDistrict] = React.useState<(typeof DISTRICTS)[number]>("All");
  const [mode, setMode] = React.useState<(typeof MODES)[number]>("All");
  const [language, setLanguage] = React.useState<(typeof LANGUAGES)[number]>("All");
  const [query, setQuery] = React.useState("");

  const all = bn ? "সব" : "All";
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return DERMATOLOGISTS.filter((doc) => {
      const dOk = district === "All" || doc.district === district;
      const mOk = mode === "All" || doc.modes.includes(mode);
      const lOk = language === "All" || doc.languages.includes(language);
      const b = DOCTOR_TEXT_BN[doc.id];
      const qOk =
        !q ||
        [doc.name, doc.specialty, doc.clinic, ...doc.focusAreas, b?.specialty ?? "", ...(b?.focus ?? [])].some((s) => s.toLowerCase().includes(q));
      return dOk && mOk && lOk && qOk;
    });
  }, [district, mode, language, query]);

  const reset = () => {
    setDistrict("All");
    setMode("All");
    setLanguage("All");
    setQuery("");
  };
  const filtersOn = district !== "All" || mode !== "All" || language !== "All" || query !== "";

  const how = [
    { icon: Search, t: bn ? "বিশেষজ্ঞ বেছে নিন" : "Pick a specialist", d: bn ? "এলাকা, ভাষা ও সময় দেখে" : "By area, language and time" },
    { icon: FileText, t: bn ? "রিপোর্ট শেয়ার করুন" : "Share your report", d: bn ? "শুধু আপনার সম্মতিতে, সময়সীমাসহ" : "Only with your consent, time-limited" },
    { icon: Stethoscope, t: bn ? "পরামর্শ পান" : "Get their advice", d: bn ? "অনলাইনে বা চেম্বারে" : "Online or at the clinic" },
  ];

  return (
    <PageShell>
      <PageHero
        eyebrow={tCommon("dermatologists")}
        title={tPages("dermaTitle")}
        lede={tPages("dermaSub")}
        actions={
          <Link href="/for-dermatologists" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <Stethoscope className="h-4 w-4" aria-hidden="true" />
            {tPages("joinAsDerm")}
          </Link>
        }
      />

      {/* how a consultation works */}
      <section aria-label={bn ? "পরামর্শ কীভাবে হয়" : "How a consultation works"} className="pb-10">
        <div className="page-wrap">
          <ol className="grid grid-cols-1 divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--surface)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {how.map((h, i) => (
              <li key={h.t} className="flex items-center gap-4 px-5 py-4">
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-tint)] text-[var(--primary)]">
                  <h.icon className="h-5 w-5" aria-hidden="true" />
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--primary-solid)] text-[11px] font-bold text-white">
                    {bn ? bnNum(i + 1) : i + 1}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{h.t}</span>
                  <span className="block text-sm text-[var(--muted)]">{h.d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-20 sm:pb-28">
        <div className="page-wrap space-y-6">
          {/* filters */}
          <div className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={bn ? "নাম বা বিষয় দিয়ে খুঁজুন — যেমন: তিল, বায়োপসি" : "Search by name or focus — e.g. moles, biopsy"}
                aria-label={bn ? "বিশেষজ্ঞ খুঁজুন" : "Search specialists"}
                className="field h-12 !rounded-xl !pl-11"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[auto_auto_auto] lg:justify-between">
              <Chips label={bn ? "এলাকা" : "Area"} value={district} options={DISTRICTS} onChange={setDistrict} display={(v) => (v === "All" ? all : bn ? DISTRICT_BN[v] : v === "Remote" ? "Online only" : v)} />
              <Chips label={bn ? "ধরন" : "Visit"} value={mode} options={MODES} onChange={setMode} display={(v) => (v === "All" ? all : bn ? MODE_BN[v] : v)} />
              <Chips label={bn ? "ভাষা" : "Language"} value={language} options={LANGUAGES} onChange={setLanguage} display={(v) => (v === "All" ? all : bn ? LANGUAGE_BN[v] : v === "বাংলা" ? "Bangla" : v)} />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[var(--muted)]" aria-live="polite">
              {bn ? (
                <>
                  <span className="font-semibold text-[var(--ink)]">{bnNum(filtered.length)} জন</span> বিশেষজ্ঞ পাওয়া গেছে
                </>
              ) : (
                <>
                  <span className="font-semibold text-[var(--ink)]">{filtered.length}</span> {filtered.length === 1 ? "specialist" : "specialists"} found
                </>
              )}
            </p>
            {filtersOn && (
              <button type="button" onClick={reset} className="cursor-pointer text-sm font-semibold text-[var(--primary)] hover:underline">
                {bn ? "ফিল্টার মুছুন" : "Clear filters"}
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Stethoscope className="h-5 w-5" />}
              title={bn ? "এই ফিল্টারে কোনো বিশেষজ্ঞ নেই" : "No dermatologists match those filters"}
              description={bn ? "এলাকা বা ধরন “সব” করে আবার দেখুন — অনলাইনে সবাই পরামর্শ দেন।" : "Try setting area or visit type to All — most specialists also see patients online."}
              action={
                <button type="button" onClick={reset} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  {bn ? "ফিল্টার মুছুন" : "Clear filters"}
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((doc) => {
                const b = bn ? DOCTOR_TEXT_BN[doc.id] : undefined;
                const today = doc.nextAvailable.startsWith("Today");
                return (
                  <article key={doc.id} className="flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
                    <div className="flex items-start gap-4">
                      <span className="relative shrink-0">
                        <DoctorAvatar id={doc.id} name={doc.name} className="h-[4.5rem] w-[4.5rem] rounded-2xl" />
                        {today && <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-[#22c55e] ring-[3px] ring-[var(--surface)]" aria-hidden="true" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2 className="flex items-start gap-1.5 text-lg font-semibold leading-snug">
                          <Link href={`/dermatologists/${doc.id}`} className="hover:text-[var(--primary)]">
                            {doc.name}
                          </Link>
                          {doc.verified && (
                            <BadgeCheck className="mt-1 h-[18px] w-[18px] shrink-0 text-[var(--primary)]" aria-label={bn ? "যাচাইকৃত" : "Verified"} />
                          )}
                        </h2>
                        <p className="mt-0.5 text-sm font-medium text-[var(--primary)]">{b?.specialty ?? doc.specialty}</p>
                        <p className="mt-1 text-[13px] text-[var(--muted)]">
                          {bn ? `${bnNum(doc.experienceYears)} বছরের অভিজ্ঞতা` : `${doc.experienceYears} years' experience`}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-2)]">{b?.bio ?? doc.bio}</p>

                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {(b?.focus ?? doc.focusAreas).map((f) => (
                        <li key={f} className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-2)]">
                          {f}
                        </li>
                      ))}
                    </ul>

                    <ul className="mt-5 space-y-2 border-t border-[var(--line)] pt-4 text-sm text-[var(--ink-2)]">
                      <li className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                        {b?.clinic ?? doc.clinic}
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Video className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                        {doc.modes.map((m) => (bn ? MODE_BN[m] : m)).join(bn ? " ও " : " & ")}
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Globe className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                        {doc.languages.map((l) => (bn ? LANGUAGE_BN[l] : l === "বাংলা" ? "Bangla" : l)).join(", ")}
                      </li>
                    </ul>

                    <div className={cn("mt-4 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm", today ? "bg-[#16a34a]/[0.08]" : "bg-[var(--surface-subtle)]")}>
                      <Calendar className={cn("h-4 w-4 shrink-0", today ? "text-[#16a34a]" : "text-[var(--muted)]")} aria-hidden="true" />
                      <span className="text-[var(--muted)]">{bn ? "পরের সময়:" : "Next slot:"}</span>
                      <span className="font-semibold text-[var(--ink)]">{b?.next ?? doc.nextAvailable}</span>
                    </div>

                    <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                      <Link href={`/dermatologists/${doc.id}`} className={buttonVariants({ variant: "outline", size: "md", className: "w-full" })}>
                        {tPages("viewProfile")}
                      </Link>
                      <Link href="/dashboard/user" className={buttonVariants({ variant: "primary", size: "md", className: "w-full" })}>
                        {tPages("requestConsult")}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <p className="flex items-start justify-center gap-2 pt-4 text-center text-sm text-[var(--muted)]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {bn
              ? "আপনি শেয়ার না করা পর্যন্ত কোনো ডাক্তার আপনার ছবি বা রিপোর্ট দেখতে পারেন না।"
              : "No doctor can see your photos or reports until you choose to share them."}
          </p>
        </div>
      </section>
    </PageShell>
  );
}
