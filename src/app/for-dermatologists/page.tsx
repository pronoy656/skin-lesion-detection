import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { LesionPreview } from "@/components/LesionPreview";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import { TriageStatusBadge, type TriageLevel } from "@/components/ui/status-badge";

const STEPS = [
  {
    icon: ShieldCheck,
    title: "Credential verification",
    desc: "Submit your medical license, specialty registration, and ID for admin verification.",
  },
  {
    icon: FileCheck2,
    title: "Risk-sorted queue",
    desc: "Review consented cases sorted by AI triage priority with full zoom, reticle, and note templates.",
  },
  {
    icon: CheckCircle2,
    title: "AI agreement feedback",
    desc: "Mark Agree / Disagree / Uncertain on AI predictions to strengthen safety monitoring.",
  },
];

const QUEUE: { id: string; region: string; level: TriageLevel; cls: "mel" | "bcc" | "nv"; label: string }[] = [
  { id: "#1182", region: "Upper back", level: "see_doctor", cls: "mel", label: "See doctor" },
  { id: "#1176", region: "Left cheek", level: "check_soon", cls: "bcc", label: "Check soon" },
  { id: "#1169", region: "Right forearm", level: "monitor", cls: "nv", label: "Monitor" },
];

export default function ForDermatologistsPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="For verified dermatologists"
        title="Structured patient timelines, before the consultation starts."
        lede={`Join ${APP_CONFIG.name} to review consent-shared lesion histories, sequential before-and-after images, ABCDE answers, and AI reference context in one calm clinical workspace.`}
        actions={
          <>
            <Link href="/dashboard/doctor" className={buttonVariants({ variant: "primary", size: "lg" })}>
              Open dermatologist desk
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/dermatologists" className={buttonVariants({ variant: "outline", size: "lg" })}>
              View public directory
            </Link>
          </>
        }
        aside={
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-lift)]">
            <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface-raised)] px-5 py-4">
              <span className="text-sm font-semibold">Triage queue</span>
              <span className="text-xs text-[var(--muted)]">Sorted by AI priority</span>
            </div>
            <ul className="divide-y divide-[var(--line)]">
              {QUEUE.map((row, i) => (
                <li key={row.id} className="flex items-center gap-4 px-5 py-4">
                  <LesionPreview seed={i + 5} lesionClass={row.cls} className="h-14 w-14 rounded-xl" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-sm font-semibold">{row.id}</span>
                    <span className="block text-xs text-[var(--muted)]">{row.region}</span>
                  </span>
                  <TriageStatusBadge level={row.level} labelOverride={row.label} />
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section className="section-y">
        <div className="page-wrap space-y-5">
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li
                  key={s.title}
                  className="flex flex-col gap-8 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--ink)] text-[var(--bg)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-heading text-5xl font-semibold tracking-tight text-[var(--line-strong)]">
                      0{i + 1}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h2 className="font-heading text-2xl font-semibold tracking-tight">{s.title}</h2>
                    <p className="text-[15px] leading-relaxed text-[var(--muted)]">{s.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="grid grid-cols-1 gap-6 rounded-[2rem] bg-[var(--band)] p-8 text-[var(--band-ink)] sm:p-12 lg:grid-cols-12 lg:items-end">
            <div className="space-y-4 lg:col-span-8">
              <h2 className="display-2">Clinician verification is managed by platform admins</h2>
              <p className="text-base leading-relaxed text-[var(--band-muted)] sm:text-lg">
                Preview both the doctor triage desk and the admin credential verification queue right now.
              </p>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/dashboard/admin"
                className={buttonVariants({ variant: "inverse", size: "lg", className: "w-full sm:w-auto" })}
              >
                View verification queue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
