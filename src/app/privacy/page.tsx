import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AlertTriangle, ArrowRight, Eye, Lock, ShieldCheck, Trash2 } from "lucide-react";
import { APP_CONFIG, type AppLocale } from "@/config/app";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";

const PRIVACY_PILLARS = [
  {
    title: "EXIF & GPS metadata stripped",
    desc: "Location coordinates, camera serial numbers, and timestamps are removed from photos before upload.",
    icon: Lock,
  },
  {
    title: "Consent-gated clinician sharing",
    desc: "Dermatologists can only view lesions you explicitly share, and you can revoke access anytime.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent access audit log",
    desc: "Every time a clinician opens a shared lesion record, an entry is written to your personal access log.",
    icon: Eye,
  },
  {
    title: "Export or delete anytime",
    desc: "Download your scan archive or permanently erase your lesions and account data on request.",
    icon: Trash2,
  },
];

const AUDIT = [
  { who: "Dr. Nadia Rahman", what: "Viewed Lesion #04 timeline", when: "Today · 10:42" },
  { who: "You", what: "Granted 7-day access", when: "Yesterday · 21:05" },
  { who: "System", what: "EXIF stripped from 2 photos", when: "Yesterday · 21:03" },
];

export default async function PrivacyPage() {
  const locale = (await getLocale()) as AppLocale;
  const tPages = await getTranslations("pages");
  const tFooter = await getTranslations("footer");

  return (
    <PageShell>
      <PageHero
        eyebrow={tFooter("privacy")}
        title={tPages("privacyTitle")}
        lede={`${APP_CONFIG.name} follows a consent-first privacy architecture: minimal metadata, encrypted storage, and zero unconsented clinician visibility.`}
        aside={
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-lift)]">
            <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface-raised)] px-5 py-4">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Eye className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                Access audit log
              </span>
              <span className="rounded-full bg-[var(--primary-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--primary)]">
                Sample
              </span>
            </div>
            <ul className="divide-y divide-[var(--line)]">
              {AUDIT.map((row) => (
                <li key={row.what} className="flex items-center justify-between gap-4 px-5 py-4 text-sm">
                  <span className="min-w-0">
                    <span className="block font-semibold">{row.who}</span>
                    <span className="block truncate text-[var(--muted)]">{row.what}</span>
                  </span>
                  <span className="shrink-0 text-xs text-[var(--muted)]">{row.when}</span>
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section className="section-y">
        <div className="page-wrap grid grid-cols-1 gap-5 md:grid-cols-2">
          {PRIVACY_PILLARS.map((p, i) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="flex flex-col gap-8 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-tint)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-heading text-4xl font-semibold tracking-tight text-[var(--line-strong)]">
                    0{i + 1}
                  </span>
                </div>
                <div className="space-y-2">
                  <h2 className="font-heading text-2xl font-semibold tracking-tight">{p.title}</h2>
                  <p className="text-[15px] leading-relaxed text-[var(--muted)]">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="page-wrap mt-5">
          <div className="grid grid-cols-1 gap-8 rounded-[2rem] bg-[var(--band)] p-8 text-[var(--band-ink)] sm:p-12 lg:grid-cols-12 lg:items-end">
            <div className="space-y-5 lg:col-span-8">
              <h2 className="display-2">Medical safety notice</h2>
              <p className="text-base leading-relaxed text-[var(--band-muted)] sm:text-lg">
                {APP_CONFIG.disclaimer[locale]}
              </p>
              <p className="flex items-start gap-3 font-medium text-[#fca5a5]">
                <AlertTriangle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                {APP_CONFIG.urgentCareNotice[locale]}
              </p>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/dashboard/user"
                className={buttonVariants({ variant: "inverse", size: "lg", className: "w-full sm:w-auto" })}
              >
                Open privacy controls
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
