import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Globe, Lock, MapPin, ShieldCheck, Video } from "lucide-react";
import { getLocale } from "next-intl/server";
import { DERMATOLOGISTS } from "@/mocks/public-content";
import { DISTRICT_BN, DOCTOR_TEXT_BN, LANGUAGE_BN, MODE_BN } from "@/mocks/doctor-bn";
import { DoctorAvatar } from "@/components/home/DoctorAvatar";
import { PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";

export function generateStaticParams() {
  return DERMATOLOGISTS.map((d) => ({ id: d.id }));
}

export default async function DermatologistProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const doc = DERMATOLOGISTS.find((d) => d.id === id);
  if (!doc) notFound();

  const bn = (await getLocale()) === "bn";
  const b = bn ? DOCTOR_TEXT_BN[doc.id] : undefined;

  const facts = [
    { icon: MapPin, label: bn ? "চেম্বার" : "Clinic", value: bn ? `${b?.clinic ?? doc.clinic} (${DISTRICT_BN[doc.district]})` : `${doc.clinic} (${doc.district})` },
    { icon: Video, label: bn ? "পরামর্শের ধরন" : "Visit types", value: doc.modes.map((m) => (bn ? MODE_BN[m] : m)).join(bn ? " ও " : ", ") },
    { icon: Calendar, label: bn ? "পরের সময়" : "Next slot", value: b?.next ?? doc.nextAvailable },
    { icon: Globe, label: bn ? "ভাষা" : "Languages", value: doc.languages.map((l) => (bn ? LANGUAGE_BN[l] : l === "বাংলা" ? "Bangla" : l)).join(", ") },
  ];

  return (
    <PageShell>
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dot-ground opacity-60 [mask-image:radial-gradient(ellipse_70%_80%_at_80%_0%,black,transparent_70%)]"
        />
        <div className="page-wrap relative pt-10 pb-14 sm:pt-16 sm:pb-20">
          <Link
            href="/dermatologists"
            className="enter mb-10 inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {bn ? "বিশেষজ্ঞদের তালিকা" : "Dermatologist directory"}
          </Link>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="enter flex flex-col gap-6 sm:flex-row sm:items-center lg:col-span-8">
              <DoctorAvatar id={doc.id} name={doc.name} className="h-24 w-24 shrink-0 rounded-2xl shadow-[var(--shadow-lift)] sm:h-28 sm:w-28" />
              <div className="space-y-3">
                {doc.verified && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-tint)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {bn ? "যাচাইকৃত চিকিৎসক" : "Verified clinician"}
                  </span>
                )}
                <h1 className="display-2">{doc.name}</h1>
                <p className="text-base text-[var(--muted)]">{b?.credentials ?? doc.credentials}</p>
              </div>
            </div>
            <div className="enter lg:col-span-4 lg:flex lg:justify-end [animation-delay:120ms]">
              <Link
                href="/dashboard/user"
                className={buttonVariants({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
              >
                {bn ? "পরামর্শ চান" : "Request consultation"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-y !pt-12 sm:!pt-16">
        <div className="page-wrap grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-7">
            <div className="space-y-4">
              <h2 className="display-3">{bn ? "পরিচিতি" : "About"}</h2>
              <p className="text-base leading-[1.8] text-[var(--ink-2)] sm:text-lg">{b?.bio ?? doc.bio}</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[var(--muted)]">{bn ? "যেসব বিষয়ে বিশেষ দক্ষ" : "Clinical focus areas"}</h2>
              <div className="flex flex-wrap gap-2">
                {(b?.focus ?? doc.focusAreas).map((area) => (
                  <span
                    key={area}
                    className="rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-medium"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--primary-tint)] p-5 text-sm leading-relaxed text-[var(--ink-2)]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              <p>
                {bn
                  ? `সম্মতি-ভিত্তিক অ্যাক্সেস: আপনি যা শেয়ার করবেন, ${doc.name} শুধু সেই ছবি বা রিপোর্টই দেখতে পারবেন — আর প্রতিটি দেখা আপনার অ্যাক্সেস লগে থাকবে।`
                  : `Consent-gated access: ${doc.name} can only see the photos or reports you choose to share, and every view is logged in your access log.`}
              </p>
            </div>
          </div>

          <dl className="divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6 shadow-[var(--shadow-soft)] lg:col-span-5">
            {facts.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="flex items-start gap-4 py-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-subtle)] text-[var(--primary)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[13px] font-semibold text-[var(--muted)]">{f.label}</dt>
                    <dd className="mt-0.5 font-medium">{f.value}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </section>
    </PageShell>
  );
}
