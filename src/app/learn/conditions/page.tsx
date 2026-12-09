import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import type { AppLocale } from "@/config/app";
import { LESION_CLASSES, type LesionClassDefinition } from "@/config/model";
import { LesionPreview } from "@/components/LesionPreview";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import { TriageStatusBadge } from "@/components/ui/status-badge";

export default async function LesionConditionsPage() {
  const locale = (await getLocale()) as AppLocale;
  const tFooter = await getTranslations("footer");
  const tPages = await getTranslations("pages");
  const classes = Object.values(LESION_CLASSES) as LesionClassDefinition[];

  return (
    <PageShell>
      <PageHero
        back={{ href: "/learn", label: "Knowledge center" }}
        eyebrow="Supported taxonomy"
        title={tFooter("conditions")}
        lede="The 7 HAM10000-style skin lesion categories our AI model can screen, along with plain-language signs and concern levels."
        actions={
          <>
            <Link href="/scan" className={buttonVariants({ variant: "primary", size: "lg" })}>
              {tPages("tryGuestScan")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/about-ai" className={buttonVariants({ variant: "outline", size: "lg" })}>
              See model limitations
            </Link>
          </>
        }
      />

      <section className="section-y !pt-12 sm:!pt-16">
        <div className="page-wrap grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls, index) => (
            <article
              key={cls.id}
              className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-soft)]"
            >
              <div className="relative overflow-hidden">
                <LesionPreview
                  seed={index + 2}
                  lesionClass={cls.id}
                  showReticle
                  className="aspect-[16/10] h-auto w-full rounded-none border-0 transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 font-mono text-xs font-semibold uppercase text-white backdrop-blur">
                  {cls.id}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-4 p-6 sm:p-7">
                <TriageStatusBadge
                  className="w-fit"
                  level={cls.concernLevel === "high" ? "see_doctor" : "monitor"}
                  labelOverride={cls.concernLevel === "high" ? "High priority" : "Low concern"}
                />
                <div className="space-y-1">
                  <h2 className="font-heading text-xl font-semibold tracking-tight">
                    {locale === "bn" ? cls.patientNameBn : cls.patientName}
                  </h2>
                  <p className="text-sm font-medium text-[var(--muted)]">{cls.technicalName}</p>
                </div>
                <p className="text-sm leading-relaxed text-[var(--ink-2)]">
                  {locale === "bn" ? cls.shortDescriptionBn : cls.shortDescription}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
