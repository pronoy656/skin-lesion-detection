"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Layers, ListChecks, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/config/app";
import { DERMATOLOGISTS, KNOWLEDGE_ARTICLES, type KnowledgeArticle } from "@/mocks/public-content";
import { DoctorAvatar } from "@/components/home/DoctorAvatar";
import { SKIN_PHOTOS, SkinPhoto } from "@/components/home/SkinPhoto";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

type Category = "All" | KnowledgeArticle["category"];
const CATEGORIES: Category[] = ["All", "Moles", "Skin Cancer", "Sun Safety", "Self-Exam", "Skin Types"];
const CATEGORY_BN: Record<Category, string> = {
  All: "সব",
  Moles: "তিল",
  "Skin Cancer": "ত্বকের ক্যান্সার",
  "Sun Safety": "রোদ থেকে সুরক্ষা",
  "Self-Exam": "নিজে পরীক্ষা",
  "Skin Types": "ত্বকের ধরন",
};
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

export default function LearnPage() {
  const locale = useLocale() as AppLocale;
  const bn = locale === "bn";
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const [category, setCategory] = React.useState<Category>("All");
  const [query, setQuery] = React.useState("");

  const catLabel = (c: Category) => (bn ? CATEGORY_BN[c] : c);
  const count = (c: Category) => (c === "All" ? KNOWLEDGE_ARTICLES.length : KNOWLEDGE_ARTICLES.filter((a) => a.category === c).length);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return KNOWLEDGE_ARTICLES.filter((a) => {
      const catOk = category === "All" || a.category === category;
      const qOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.titleBn.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.excerptBn.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, query]);

  const guides = [
    {
      href: "/learn/abcde",
      icon: ListChecks,
      photo: SKIN_PHOTOS.nevusDermoscopic,
      title: bn ? "ABCDE দিয়ে নিজের দাগ যাচাই" : "Check your own spot with ABCDE",
      sub: bn
        ? "পাঁচটি লক্ষণ, ছবিসহ — কোনটা স্বাভাবিক আর কোনটা দেখানো দরকার। শেষে আপনার জন্য পরামর্শ।"
        : "Five signs, with pictures — what's typical and what's worth showing a doctor. Ends with advice for you.",
      meta: bn ? "ইন্টারঅ্যাক্টিভ · ৩ মিনিট" : "Interactive · 3 min",
      cta: bn ? "গাইড শুরু করুন" : "Start the guide",
    },
    {
      href: "/learn/conditions",
      icon: Layers,
      photo: SKIN_PHOTOS.moleClinical,
      title: bn ? "৭ ধরনের দাগ চিনুন" : "Know the 7 types of spot",
      sub: bn
        ? "এআই যে সাতটি ধরন চেনে, সহজ ভাষায় — কোনটা সাধারণত নিরীহ, কোনটায় সতর্ক থাকতে হয়।"
        : "The seven types the AI recognises, in plain words — which are usually harmless and which need care.",
      meta: bn ? "রেফারেন্স · ৫ মিনিট" : "Reference · 5 min",
      cta: bn ? "ধরনগুলো দেখুন" : "See the types",
    },
  ];

  return (
    <PageShell>
      <PageHero eyebrow={tCommon("learn")} title={tPages("learnTitle")} lede={tPages("learnSub")}>
        <div className="enter relative mx-auto mt-8 w-full max-w-xl [animation-delay:180ms]">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={bn ? "যেমন: তিল, রোদ, ছবি তোলা…" : "Try: moles, sun, taking photos…"}
            aria-label={bn ? "প্রবন্ধ খুঁজুন" : "Search articles"}
            className="field h-14 !rounded-full !pl-14 text-base shadow-[var(--shadow-soft)]"
          />
        </div>
      </PageHero>

      {/* start here */}
      {!query && (
        <section aria-labelledby="start-here" className="pb-6">
          <div className="page-wrap space-y-5">
            <h2 id="start-here" className="text-xl font-semibold">
              {bn ? "এখান থেকে শুরু করুন" : "Start here"}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {guides.map((g) => (
                <Link
                  key={g.href}
                  href={g.href}
                  className="group grid grid-cols-[7rem_minmax(0,1fr)] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition-colors hover:border-[color-mix(in_srgb,var(--primary)_35%,var(--line))] sm:grid-cols-[11rem_minmax(0,1fr)]"
                >
                  <SkinPhoto src={g.photo} alt="" zoom={1.3} className="h-full min-h-[11rem] w-full" imgClassName="group-hover:scale-[1.38]" />
                  <div className="flex flex-col p-5 sm:p-6">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--muted)]">
                      <g.icon className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                      {g.meta}
                    </span>
                    <h3 className="mt-2 text-lg font-semibold leading-snug">{g.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">{g.sub}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-[var(--primary)]">
                      {g.cta}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* articles */}
      <section aria-labelledby="articles" className="section-y !pt-12">
        <div className="page-wrap space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="articles" className="text-xl font-semibold">
              {bn ? "সব প্রবন্ধ" : "All articles"}
            </h2>
            <p className="text-sm text-[var(--muted)]" aria-live="polite">
              {bn ? `${bnNum(filtered.length)}টি প্রবন্ধ` : `${filtered.length} ${filtered.length === 1 ? "article" : "articles"}`}
            </p>
          </div>

          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [scrollbar-width:none]" role="group" aria-label={bn ? "বিষয় অনুযায়ী" : "Filter by topic"}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
                  category === c
                    ? "border-[var(--primary-solid)] bg-[var(--primary-solid)] text-white"
                    : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--ink-2)]"
                )}
              >
                {catLabel(c)}
                <span className={cn("text-xs", category === c ? "text-white/80" : "text-[var(--muted)]")}>{bn ? bnNum(count(c)) : count(c)}</span>
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title={bn ? "কোনো প্রবন্ধ মেলেনি" : "No matching articles"}
              description={bn ? "অন্য শব্দে খুঁজুন বা “সব” বিষয় বেছে নিন।" : "Try a different word, or pick “All” topics."}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setCategory("All");
                    setQuery("");
                  }}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  {bn ? "ফিল্টার মুছুন" : "Reset filters"}
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((article) => {
                const doc = DERMATOLOGISTS.find((d) => d.name === article.author);
                return (
                  <Link
                    key={article.slug}
                    href={`/learn/${article.slug}`}
                    className="group flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition-colors hover:border-[color-mix(in_srgb,var(--primary)_35%,var(--line))] sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="rounded-full bg-[var(--primary-tint)] px-2.5 py-0.5 font-semibold text-[var(--primary)]">{catLabel(article.category)}</span>
                      <span className="inline-flex items-center gap-1.5 text-[var(--muted)]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {bn ? `${bnNum(article.readingMinutes)} মিনিটে পড়ুন` : `${article.readingMinutes} min read`}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold leading-snug text-[var(--ink)] group-hover:text-[var(--primary)]">
                      {bn ? article.titleBn : article.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-2)]">{bn ? article.excerptBn : article.excerpt}</p>
                    <div className="mt-auto flex items-center gap-3 pt-5">
                      {doc ? (
                        <DoctorAvatar id={doc.id} name={doc.name} className="h-9 w-9 shrink-0 rounded-full" />
                      ) : (
                        <span className="h-9 w-9 shrink-0 rounded-full bg-[var(--surface-subtle)]" />
                      )}
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block truncate text-sm font-semibold">{article.author}</span>
                        <span className="text-xs text-[var(--muted)]">{bn ? "বিশেষজ্ঞ-পর্যালোচিত" : "Reviewed by a specialist"}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--primary)]" aria-hidden="true" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
