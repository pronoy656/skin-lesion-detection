"use client";

import * as React from "react";
import { BadgeCheck, Quote, Star } from "lucide-react";
import { useLocale } from "next-intl";
import type { AppLocale } from "@/config/app";
import { REVIEWS, type Review } from "@/mocks/reviews";
import { DoctorAvatar } from "@/components/home/DoctorAvatar";
import { Highlight, PillBadge } from "@/components/layout/PageShell";
import { cn } from "@/lib/utils";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const toBn = (s: string | number) => String(s).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

const COPY = {
  badge: { en: "Reviews", bn: "রিভিউ" },
  title: { en: "Trusted by people who keep an eye on their skin", bn: "যাঁরা ত্বকের যত্ন নেন, তাঁদের আস্থা" },
  sub: {
    en: "Patients and dermatologists on what a calm, honest skin check feels like in practice.",
    bn: "রোগী আর চর্মরোগ বিশেষজ্ঞরা জানাচ্ছেন — শান্ত, সৎ একটি স্কিন চেক বাস্তবে কেমন লাগে।",
  },
  verified: { en: "Verified", bn: "যাচাইকৃত" },
  stars: { en: "stars", bn: "তারা" },
  note: {
    en: "Reviews describe personal experiences. DermaScan gives guidance, not a diagnosis.",
    bn: "রিভিউগুলো ব্যক্তিগত অভিজ্ঞতা। DermaScan নির্দেশনা দেয়, রোগ নির্ণয় নয়।",
  },
};

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn("h-4 w-4", i <= Math.round(value) ? "fill-[#f5a524] text-[#f5a524]" : "fill-[var(--line)] text-[var(--line)]")}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

function ReviewCard({ review, locale, featured }: { review: Review; locale: AppLocale; featured?: boolean }) {
  const name = review.name[locale];
  const isDoctor = Boolean(review.doctorId);
  return (
    <figure
      className={cn(
        "group relative flex h-full w-[19.5rem] shrink-0 flex-col rounded-[1.6rem] p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 sm:w-[23rem]",
        featured
          ? "overflow-hidden bg-[#071a3d] text-white shadow-[0_30px_60px_-30px_rgba(7,26,61,0.7)]"
          : "border border-[var(--line)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(16,24,40,0.04),0_24px_48px_-32px_rgba(11,58,143,0.35)] hover:shadow-[0_1px_2px_rgba(16,24,40,0.04),0_30px_60px_-30px_rgba(11,58,143,0.45)]"
      )}
    >
      {featured && (
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(closest-side,rgba(47,155,255,0.55),transparent)] blur-xl" />
      )}

      <div className="relative flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <Stars value={review.rating} />
          <span className="sr-only">
            {locale === "bn" ? `${toBn(review.rating)} ${COPY.stars.bn}` : `${review.rating} ${COPY.stars.en}`}
          </span>
        </span>
        <Quote
          className={cn("h-7 w-7 -scale-x-100", featured ? "text-white/15" : "text-[var(--primary-tint-strong,var(--primary-tint))]")}
          aria-hidden="true"
        />
      </div>

      <blockquote className={cn("relative mt-4 flex-1 text-[15px] leading-relaxed", featured ? "text-white/90" : "text-[var(--ink-2)]")}>
        <p>“{review.quote[locale]}”</p>
      </blockquote>

      <figcaption
        className={cn(
          "relative mt-6 flex items-center gap-3 border-t pt-5",
          featured ? "border-white/10" : "border-[var(--line)]"
        )}
      >
        {isDoctor ? (
          <DoctorAvatar id={review.doctorId!} name="" className={cn("h-11 w-11 rounded-full ring-2", featured ? "ring-white/20" : "ring-[var(--line)]")} />
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold text-white",
              review.tint
            )}
          >
            {initials(review.name.en)}
          </span>
        )}
        <span className="min-w-0 flex-1 leading-tight">
          <span className="flex items-center gap-1.5">
            <cite className="truncate text-[15px] font-semibold not-italic tracking-tight">{name}</cite>
            <BadgeCheck
              className={cn("h-4 w-4 shrink-0", featured ? "text-[#8fd0ff]" : "text-[var(--primary)]")}
              aria-label={COPY.verified[locale]}
            />
          </span>
          <span className={cn("mt-1 block truncate text-[13px]", featured ? "text-[#b3c9ee]" : "text-[var(--muted)]")}>
            {review.meta[locale]}
          </span>
        </span>
      </figcaption>

      <span
        className={cn(
          "relative mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
          featured ? "bg-white/10 text-[#cfe6ff]" : "bg-[var(--primary-tint)] text-[var(--primary)]"
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        {review.tag[locale]}
      </span>
    </figure>
  );
}

/** A row that scrolls on its own; the copy after the first set is only there for the loop. */
function MarqueeRow({ items, locale, reverse, duration }: { items: Review[]; locale: AppLocale; reverse?: boolean; duration: number }) {
  return (
    <div className="marquee group/marquee">
      <div className={cn("marquee-track gap-5 py-3", reverse && "marquee-reverse")} style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex gap-5" aria-hidden={copy === 1 ? true : undefined}>
            {items.map((r, i) => (
              <li key={`${copy}-${r.id}`} className="flex">
                <ReviewCard review={r} locale={locale} featured={(i + (reverse ? 2 : 0)) % 4 === 1} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function ReviewsSection() {
  const locale = useLocale() as AppLocale;
  const half = Math.ceil(REVIEWS.length / 2);
  const rowA = REVIEWS.slice(0, half);
  const rowB = REVIEWS.slice(half);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section-y relative scroll-mt-16 overflow-hidden border-t border-[var(--line)]">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[64rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary-bright)_16%,transparent),transparent)] blur-2xl" />

      {/* centred heading */}
      <div className="page-wrap relative flex flex-col items-center space-y-5 text-center">
        <PillBadge tag={null}>{COPY.badge[locale]}</PillBadge>
        <h2 id="reviews-title" className="display-2 mx-auto max-w-[44rem]">
          <Highlight text={COPY.title[locale]} />
        </h2>
        <p className="lede mx-auto max-w-xl">{COPY.sub[locale]}</p>
      </div>

      {/* scrolling review rows; hover or focus pauses them */}
      <div className="relative mt-12 space-y-2 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] sm:mt-16">
        <MarqueeRow items={rowA} locale={locale} duration={64} />
        <MarqueeRow items={rowB} locale={locale} duration={72} reverse />
      </div>

      <p className="page-wrap relative mt-8 text-center text-xs text-[var(--muted)]">{COPY.note[locale]}</p>
    </section>
  );
}
