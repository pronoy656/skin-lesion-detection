"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, EyeOff, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { DERMATOLOGISTS } from "@/mocks/public-content";
import { BrandMark } from "@/components/layout/BrandMark";
import { LocaleToggle } from "@/components/layout/LocaleToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { DoctorAvatar } from "@/components/home/DoctorAvatar";
import { useTx } from "@/components/auth/fields";

export type AuthVariant = "login" | "signup" | "recovery";

/** Split screen (desktop): the photo showcase on the left, the form on the right. */
export function AuthShell({ variant, children }: { variant: AuthVariant; children: React.ReactNode }) {
  const { tx } = useTx();
  return (
    <div className="relative min-h-[100svh] bg-[var(--bg)] text-[var(--ink)] lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* phone: soft light behind the form */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(70%_100%_at_50%_0%,color-mix(in_srgb,var(--primary-bright)_16%,transparent),transparent)] lg:hidden" />

      {/* form column */}
      <div className="relative flex min-h-[100svh] flex-col px-5 py-5 sm:px-10 lg:px-14 xl:px-20">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 rounded-xl" aria-label={`${APP_CONFIG.name} home`}>
            <BrandMark />
            <span className="whitespace-nowrap font-heading text-[1.1rem] font-semibold tracking-tight">{APP_CONFIG.name}</span>
          </Link>
          <div className="flex items-center gap-2">
            <LocaleToggle />
            <ThemeToggle />
          </div>
        </header>

        <main id="main" className="flex flex-1 items-center justify-center py-10">
          <div className="auth-enter w-full max-w-[25rem]">{children}</div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]">
          <Link href="/" className="inline-flex items-center gap-1.5 font-medium hover:text-[var(--ink)]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {tx("Back to home", "হোমে ফিরে যান")}
          </Link>
          <span className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[var(--ink)]">
              {tx("Privacy", "গোপনীয়তা")}
            </Link>
            <Link href="/contact" className="hover:text-[var(--ink)]">
              {tx("Help", "সাহায্য")}
            </Link>
          </span>
        </footer>
      </div>

      {/* showcase column */}
      <aside className="sticky top-0 hidden h-[100svh] p-3 lg:order-first lg:block">
        <Showcase variant={variant} />
      </aside>
    </div>
  );
}

const COPY = {
  login: {
    eyebrow: { en: "Your skin, on record", bn: "আপনার ত্বকের রেকর্ড" },
    title: { en: "Every spot you track, right where you left it.", bn: "যেখানে রেখেছিলেন, প্রতিটি দাগ সেখানেই।" },
    sub: { en: "History, body map and doctor reports — synced to your account.", bn: "ইতিহাস, বডি ম্যাপ আর ডাক্তারের রিপোর্ট — সব আপনার অ্যাকাউন্টে।" },
  },
  signup: {
    eyebrow: { en: "Create your account", bn: "অ্যাকাউন্ট খুলুন" },
    title: { en: "Your first skin check takes about 30 seconds.", bn: "প্রথম স্কিন চেক মাত্র ৩০ সেকেন্ডে।" },
    sub: { en: "Photograph a spot, answer six questions, get one clear next step.", bn: "দাগের ছবি তুলুন, ছয়টি প্রশ্নের উত্তর দিন, পান একটি স্পষ্ট পরবর্তী পদক্ষেপ।" },
  },
  recovery: {
    eyebrow: { en: "Account security", bn: "অ্যাকাউন্ট নিরাপত্তা" },
    title: { en: "Your photos stay yours, even while you reset.", bn: "পাসওয়ার্ড বদলালেও আপনার ছবি থাকে শুধু আপনার।" },
    sub: { en: "One-time codes, encrypted storage and consent-only doctor access.", bn: "এককালীন কোড, এনক্রিপ্টেড সংরক্ষণ আর সম্মতি ছাড়া কোনো ডাক্তার অ্যাক্সেস নয়।" },
  },
};

function Showcase({ variant }: { variant: AuthVariant }) {
  const { bn } = useTx();
  const c = COPY[variant];
  const L = (o: { en: string; bn: string }) => (bn ? o.bn : o.en);

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[linear-gradient(160deg,#eaf4ff_0%,#d7e9ff_45%,#c4ddff_100%)] p-10 dark:bg-[linear-gradient(160deg,#0d1b33,#0b2547_60%,#0a2f5e)] xl:p-14">
      {/* light + grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-24 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.85),transparent)] blur-2xl dark:opacity-10" />
        <div className="absolute -bottom-40 -left-20 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(47,155,255,0.35),transparent)] blur-3xl" />
        <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(11,58,143,0.18)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_60%_45%,black,transparent)] dark:opacity-20" />
      </div>

      {/*
        Every auth screen: a dermatologist checking a mole with a magnifying glass.
        Photo: Bermix Studio on Unsplash (Unsplash License) —
        https://unsplash.com/photos/PNdOpC-6q-I
        It fills the lower part of the panel and fades into the blue above, so the heading
        always sits on a calm background.
      */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-[24%] [mask-image:linear-gradient(to_bottom,transparent,black_24%)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/auth-dermatologist.webp"
            alt=""
            width={1600}
            height={1068}
            fetchPriority="high"
            className="h-full w-full object-cover"
            style={{ objectPosition: "54% 45%" }}
          />
          {/* soft blue grade so the photo matches the brand, deeper at the bottom for the trust strip */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(7,26,61,0.3))] dark:bg-[linear-gradient(180deg,rgba(13,27,51,0.35),rgba(13,27,51,0.15)_45%,rgba(7,16,33,0.6))] dark:mix-blend-normal" />
        </div>

      <div className="relative">
        <p className={bn ? "text-sm font-semibold text-[var(--primary)]" : "text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]"}>{L(c.eyebrow)}</p>
        <h2 className="mt-4 max-w-[30rem] font-heading text-[clamp(1.9rem,1rem+1.6vw,2.75rem)] font-semibold !leading-[1.18] tracking-[-0.03em]">{L(c.title)}</h2>
        <p className="mt-4 max-w-[28rem] text-base leading-relaxed text-[var(--ink-2)]">{L(c.sub)}</p>
      </div>

      <PhotoStage variant={variant} />
    </div>
  );
}

/**
 * Chips and the trust strip laid over the dermatologist photo
 * (the photo itself is the panel background, see Showcase).
 */
function PhotoStage({ variant }: { variant: AuthVariant }) {
  const { tx } = useTx();
  const recovery = variant === "recovery";
  const chip =
    "flex items-center gap-2.5 rounded-2xl border border-white/70 bg-white/85 px-3.5 py-2.5 shadow-[0_18px_40px_-20px_rgba(11,58,143,0.45)] backdrop-blur-md dark:border-white/10 dark:bg-[#10203b]/90";

  return (
    <div className="relative -mx-10 -mb-10 mt-6 min-h-0 flex-1 xl:-mx-14 xl:-mb-14">
      {/* floating chips, kept clear of the magnifying glass in the middle */}
      <div className="pointer-events-none absolute inset-0">
        <div className={`${chip} absolute left-6 top-[6%] xl:left-10`}>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e7f8ef] text-[#0f8a5f] dark:bg-[#0f8a5f]/20">
            {recovery ? <ShieldCheck className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold">{recovery ? tx("Account protected", "অ্যাকাউন্ট সুরক্ষিত") : tx("Private by default", "ডিফল্টভাবে গোপনীয়")}</span>
            <span className="block text-xs text-[var(--muted)]">{recovery ? tx("Photos untouched by a reset", "রিসেটেও ছবি অক্ষত") : tx("Location data removed", "লোকেশন তথ্য মুছে ফেলা")}</span>
          </span>
        </div>

        <div className={`${chip} absolute bottom-[24%] right-6 py-2.5 pl-2.5 pr-4 xl:right-10`}>
          <span className="flex -space-x-2">
            {DERMATOLOGISTS.slice(0, 3).map((d) => (
              <DoctorAvatar key={d.id} id={d.id} name={d.name} className="h-8 w-8 rounded-full ring-2 ring-white dark:ring-[#10203b]" />
            ))}
          </span>
          <span className="leading-tight">
            <span className="flex items-center gap-1 text-[13px] font-semibold">
              {tx("Verified doctors", "যাচাইকৃত ডাক্তার")}
              <BadgeCheck className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            </span>
            <span className="block text-xs text-[var(--muted)]">{tx("Share only with consent", "শুধু সম্মতিতে শেয়ার")}</span>
          </span>
        </div>
      </div>

      {/* trust strip over the faded bottom of the photo */}
      <ul className="absolute inset-x-6 bottom-6 grid grid-cols-3 gap-3 rounded-2xl border border-white/70 bg-white/80 px-4 py-3.5 text-[13px] shadow-[0_18px_40px_-24px_rgba(11,58,143,0.45)] backdrop-blur-md dark:border-white/10 dark:bg-[#10203b]/85 xl:inset-x-10 xl:bottom-8">
        {[
          { icon: EyeOff, t: tx("EXIF stripped", "EXIF মুছে ফেলা") },
          { icon: UserCheck, t: tx("Consent first", "সম্মতি আগে") },
          { icon: ShieldCheck, t: tx("Never a diagnosis", "রোগ নির্ণয় নয়") },
        ].map((x) => (
          <li key={x.t} className="flex items-center justify-center gap-2 font-medium text-[var(--ink-2)]">
            <x.icon className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            {x.t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Heading block every auth screen starts with. */
export function AuthHeading({ icon, title, sub }: { icon?: React.ReactNode; title: string; sub: React.ReactNode }) {
  return (
    <div className="mb-8">
      {icon && (
        <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-[1.1rem] bg-[var(--surface)] text-[var(--primary)] shadow-[0_1px_2px_rgba(16,24,40,0.06),0_16px_32px_-16px_rgba(11,58,143,0.35)] ring-1 ring-[var(--line)]">
          {icon}
        </span>
      )}
      <h1 className="font-heading text-[2rem] font-semibold !leading-[1.2] tracking-[-0.03em] sm:text-[2.25rem]">{title}</h1>
      <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--muted)]">{sub}</p>
    </div>
  );
}
