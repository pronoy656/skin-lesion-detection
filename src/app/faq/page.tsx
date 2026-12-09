"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, ArrowRight, Plus } from "lucide-react";
import { APP_CONFIG, type AppLocale } from "@/config/app";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Does this diagnose cancer?",
    a: "No. Every output is an AI-assisted analysis and Next Step suggestion — not a medical diagnosis. Always consult a qualified dermatologist.",
  },
  {
    q: "How accurate is the AI?",
    a: "Model accuracy varies by image quality, lighting, and skin tone. We display clearly labeled placeholder metrics until clinical validation is finalized, and never emphasize a class when confidence is below 60%.",
  },
  {
    q: "Is my photo safe?",
    a: "Yes. Location/EXIF metadata is stripped before upload, and dermatologists can only see records you explicitly share via consent.",
  },
  {
    q: "Is it free?",
    a: "Guest quick checks and personal lesion tracking are free. Paid consultation fees apply only if you book a session with a dermatologist.",
  },
  {
    q: "Can I use it for my family?",
    a: "Yes, the Patient App supports family member profiles so you can track spots separately for parents, partners, or children.",
  },
  {
    q: "What if the result is unclear?",
    a: "When photo quality is poor or confidence is below 60%, we show 'Retake or Consult' with tips to capture a sharper image or speak with a doctor.",
  },
];

export default function FaqPage() {
  const locale = useLocale() as AppLocale;
  const tPages = useTranslations("pages");
  const tFooter = useTranslations("footer");
  const [openIdx, setOpenIdx] = React.useState<number | null>(0);

  return (
    <PageShell>
      <PageHero eyebrow={tFooter("faq")} title={tPages("faqTitle")} />

      <section className="section-y !pt-12 sm:!pt-16">
        <div className="page-wrap grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="border-t border-[var(--line)] lg:col-span-8">
            {FAQS.map((item, idx) => {
              const open = openIdx === idx;
              return (
                <div key={item.q} className="border-b border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(open ? null : idx)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left font-heading text-lg font-semibold tracking-tight cursor-pointer sm:py-7 sm:text-2xl"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-xs font-normal text-[var(--muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors",
                        open
                          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                          : "border-[var(--line-strong)] text-[var(--ink)]"
                      )}
                    >
                      <Plus
                        className={cn("h-4 w-4 transition-transform duration-300", open && "rotate-45")}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300",
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-7 pl-8 text-base leading-relaxed text-[var(--muted)]">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <div className="space-y-6 rounded-[var(--radius-card)] bg-[var(--band)] p-6 text-[var(--band-ink)] sm:p-8">
              <h2 className="display-3">Still have a question?</h2>
              <p className="flex items-start gap-3 text-[15px] leading-relaxed text-[#fca5a5]">
                <AlertTriangle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                {APP_CONFIG.urgentCareNotice[locale]}
              </p>
              <Link href="/contact" className={buttonVariants({ variant: "inverse", size: "lg", className: "w-full" })}>
                Contact support
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
