"use client";

import Link from "next/link";
import { ArrowRight, ChevronRight, Mail, MessageSquareText, Phone, Stethoscope } from "lucide-react";
import { useLocale } from "next-intl";
import { APP_CONFIG, type AppLocale } from "@/config/app";
import { DERMATOLOGISTS } from "@/mocks/public-content";
import { DoctorAvatar } from "@/components/home/DoctorAvatar";
import { buttonVariants } from "@/components/ui/button";

/** Closing call to action on the home page: every way to reach a person. */
export function ContactCta() {
  const locale = useLocale() as AppLocale;
  const bn = locale === "bn";

  const routes = [
    {
      href: "/contact",
      icon: MessageSquareText,
      title: bn ? "বার্তা পাঠান" : "Send us a message",
      sub: bn ? "ফর্ম পূরণ করুন, আমরা উত্তর দেব" : "Fill in the form and we'll reply",
    },
    {
      href: `mailto:${APP_CONFIG.supportEmail}`,
      icon: Mail,
      title: bn ? "ইমেইল সাপোর্ট" : "Email support",
      sub: APP_CONFIG.supportEmail,
    },
    {
      href: "/for-dermatologists",
      icon: Stethoscope,
      title: bn ? "আপনি কি চর্মরোগ বিশেষজ্ঞ?" : "Are you a dermatologist?",
      sub: bn ? "আমাদের বিশেষজ্ঞ নেটওয়ার্কে যোগ দিন" : "Join our specialist network",
    },
  ];

  return (
    <section aria-labelledby="contact-cta-title" className="pb-20 pt-4 sm:pb-28">
      <div className="page-wrap">
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(16,24,40,0.04),0_32px_64px_-40px_rgba(11,58,143,0.35)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* left: the ask */}
          <div className="relative flex flex-col justify-center gap-6 bg-[var(--primary-tint)] p-7 sm:p-10 lg:p-12">
            <div className="flex -space-x-2.5">
              {DERMATOLOGISTS.slice(0, 4).map((doc) => (
                <DoctorAvatar key={doc.id} id={doc.id} name={doc.name} className="h-11 w-11 rounded-full ring-[3px] ring-[var(--primary-tint)]" />
              ))}
            </div>
            <h2 id="contact-cta-title" className="display-2 max-w-xl">
              {bn ? "এখনো প্রশ্ন আছে? আমাদের সাথে কথা বলুন" : "Still unsure? Talk to a real person"}
            </h2>
            <p className="lede max-w-lg">
              {bn
                ? "স্ক্যান, ফলাফল বা প্রাইভেসি — যেকোনো প্রশ্নে আমাদের টিম সাধারণত এক কর্মদিবসের মধ্যে উত্তর দেয়।"
                : "Scans, results or privacy — whatever you're unsure about, our team usually replies within one working day."}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className={buttonVariants({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}>
                {bn ? "যোগাযোগ করুন" : "Contact us"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/dermatologists" className={buttonVariants({ variant: "outline", size: "lg", className: "w-full sm:w-auto" })}>
                {bn ? "বিশেষজ্ঞ খুঁজুন" : "Find a dermatologist"}
              </Link>
            </div>
          </div>

          {/* right: the routes */}
          <div className="flex flex-col justify-between gap-4 p-4 sm:p-6 lg:p-8">
            <ul className="space-y-1">
              {routes.map((r) => {
                const Icon = r.icon;
                return (
                  <li key={r.href}>
                    <Link
                      href={r.href}
                      className="group flex items-center gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-[var(--surface-subtle)]"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-subtle)] text-[var(--primary)] transition-colors group-hover:bg-[var(--primary-tint)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-[var(--ink)]">{r.title}</span>
                        <span className="mt-0.5 block truncate text-sm text-[var(--muted)]">{r.sub}</span>
                      </span>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--primary)]"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="flex items-start gap-3 rounded-xl bg-[#dc2626]/[0.06] p-4 text-sm leading-relaxed text-[var(--ink-2)]">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#dc2626]" aria-hidden="true" />
              <span>
                {bn
                  ? "দাগ থেকে বেশি রক্তপাত, তীব্র ব্যথা বা জরুরি অবস্থা হলে অপেক্ষা না করে কাছের হাসপাতালে যান।"
                  : "If a spot is bleeding heavily, very painful or you feel unwell, don't wait for us — go to your nearest hospital."}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
