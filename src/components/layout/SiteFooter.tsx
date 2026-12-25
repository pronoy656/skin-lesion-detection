"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, ArrowRight, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { APP_CONFIG, isDoctorPage, type AppLocale } from "@/config/app";
import { BrandMark } from "@/components/layout/BrandMark";
import { LocaleToggle } from "@/components/layout/LocaleToggle";
import { buttonVariants } from "@/components/ui/button";

export function SiteFooter() {
  const t = useTranslations("footer");
  const tCommon = useTranslations("common");
  const tF = useTranslations("foundation");
  const locale = useLocale() as AppLocale;
  const forDoctor = isDoctorPage(usePathname());

  const columns = [
    {
      title: t("product"),
      links: [
        { href: "/for-patients", label: tCommon("forPatients") },
        { href: "/how-it-works", label: tCommon("howItWorks") },
        { href: "/scan", label: tCommon("startSkinCheck") },
        { href: "/dashboard/user", label: tCommon("patientPortal") },
        { href: "/dashboard/doctor", label: tCommon("doctorPortal") },
        { href: "/dashboard/admin", label: tCommon("adminPortal") },
      ],
    },
    {
      title: t("resources"),
      links: [
        { href: "/learn", label: tCommon("learn") },
        { href: "/learn/abcde", label: t("abcde") },
        { href: "/learn/conditions", label: t("conditions") },
        { href: "/about-ai", label: tCommon("aboutAi") },
        { href: "/privacy", label: t("privacy") },
      ],
    },
    {
      title: t("clinicians"),
      links: [
        { href: "/dermatologists", label: tCommon("dermatologists") },
        { href: "/for-dermatologists", label: t("forDoctors") },
        { href: "/faq", label: t("faq") },
        { href: "/contact", label: t("contact") },
      ],
    },
  ];

  return (
    <footer className="mt-auto bg-[var(--band)] bg-[radial-gradient(70%_60%_at_50%_0%,rgba(92,179,255,0.38),transparent_70%)] text-[var(--band-ink)]">
      {/* Closing statement */}
      <div className="page-wrap pt-16 sm:pt-24">
        <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-14 sm:pb-20 lg:grid-cols-12 lg:items-end">
          <h2 className="display-2 lg:col-span-8 max-w-3xl">{forDoctor ? t("doctorCtaTitle") : tF("ctaTitle")}</h2>
          <div className="lg:col-span-4 flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link
              href={forDoctor ? "/dashboard/doctor" : "/scan"}
              className={buttonVariants({ variant: "inverse", size: "lg", className: "w-full sm:w-auto" })}
            >
              {forDoctor ? tCommon("openDoctorDesk") : tCommon("startSkinCheck")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div className="page-wrap py-14 sm:py-16 space-y-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5 space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMark />
              <span className="font-heading text-lg font-bold">{APP_CONFIG.name}</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--band-muted)]">{t("tagline")}</p>
            <LocaleToggle className="border-white/15 bg-white/5 [&_button[aria-pressed=false]]:text-[var(--band-muted)] [&_button[aria-pressed=false]:hover]:text-white [&_[data-locale-indicator]]:bg-white [&_button[aria-pressed=true]]:text-[var(--band)]" />
          </div>

          {/* Link columns */}
          <div className="md:col-span-7 grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title} className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--band-muted)]">
                  {col.title}
                </h3>
                <ul className="space-y-1">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="link-draw inline-block py-1.5 text-[15px] text-[var(--band-ink)]/90 hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Mandatory medical disclaimer + urgent care notice */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-[13px] leading-relaxed md:grid-cols-2">
          <div className="flex items-start gap-3 text-[var(--band-muted)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8fd0ff]" aria-hidden="true" />
            <p>{APP_CONFIG.disclaimer[locale]}</p>
          </div>
          <div className="flex items-start gap-3 text-[#fca5a5]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="font-medium">{APP_CONFIG.urgentCareNotice[locale]}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-[var(--band-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {APP_CONFIG.name}. Educational &amp; triage companion.
          </p>
          <p>EN / বাংলা · Privacy-first architecture</p>
        </div>
      </div>
    </footer>
  );
}
