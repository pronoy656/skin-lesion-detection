"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  FileSearch,
  MapPin,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { APP_CONFIG, type AppLocale } from "@/config/app";
import { LesionPreview } from "@/components/LesionPreview";
import { Badge } from "@/components/ui/badge";
import { BodyMap, type BodyMapPin } from "@/components/ui/body-map";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CompareSlider } from "@/components/ui/compare-slider";
import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { ReviewStatusBadge, TriageStatusBadge } from "@/components/ui/status-badge";
import { Stepper } from "@/components/ui/stepper";

const DEMO_PINS: BodyMapPin[] = [
  {
    id: "pin-1",
    label: "Left Forearm Mole",
    region: "Left Arm / Shoulder",
    side: "front",
    x: 74,
    y: 34,
    level: "monitor",
  },
  {
    id: "pin-2",
    label: "Chest Sun Spot",
    region: "Chest / Upper Torso",
    side: "front",
    x: 46,
    y: 26,
    level: "check_soon",
  },
  {
    id: "pin-3",
    label: "Upper Back Spot",
    region: "Upper Back",
    side: "back",
    x: 38,
    y: 24,
    level: "see_doctor",
  },
];

export function FoundationPreview() {
  const t = useTranslations("foundation");
  const tCommon = useTranslations("common");
  const locale = useLocale() as AppLocale;

  const [selectedPin, setSelectedPin] = React.useState<BodyMapPin>(DEMO_PINS[0]);
  const [stepIndex, setStepIndex] = React.useState(2);

  return (
    <div className="relative overflow-hidden">
      {/* Subtle organic background shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[var(--primary-tint)] opacity-60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-72 -left-24 h-80 w-80 rounded-full bg-[#F97360]/15 opacity-60 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        {/* Hero Preview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="teal">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t("eyebrow")}
            </Badge>

            <h1 className="font-heading text-[clamp(2.25rem,4.5vw,3.75rem)] font-extrabold leading-[1.1] text-[var(--ink)]">
              {t("headline")}
            </h1>

            <p className="text-base sm:text-lg text-[var(--muted)] max-w-2xl leading-relaxed">
              {t("subheadline")}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard/user"
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                {tCommon("startSkinCheck")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/dashboard/doctor"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <Stethoscope className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                {tCommon("doctorPortal")}
              </Link>
              <Link
                href="/dashboard/admin"
                className={buttonVariants({ variant: "ghost", size: "lg" })}
              >
                {tCommon("adminPortal")}
              </Link>
            </div>

            <p className="text-xs font-medium text-[var(--muted)] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
              {t("trustLine")}
            </p>
          </div>

          {/* Real-looking Phone Mockup Result Preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-[340px]">
              <div className="rounded-[2.25rem] border-[6px] border-[#0B1B2B]/90 dark:border-white/15 bg-[var(--surface)] p-5 shadow-xl space-y-4">
                <div className="mx-auto h-1.5 w-14 rounded-full bg-black/10 dark:bg-white/15" />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    Left Forearm • Today
                  </span>
                  <TriageStatusBadge level="monitor" />
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl bg-[var(--surface-subtle)] p-3">
                  <LesionPreview
                    seed={3}
                    lesionClass="nv"
                    className="h-16 w-16 rounded-xl"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      AI Predicted Class
                    </p>
                    <p className="font-heading text-sm font-bold text-[var(--ink)] truncate">
                      Common Mole (Possible)
                    </p>
                    <p className="text-xs text-[var(--muted)]">Melanocytic nevus</p>
                  </div>
                </div>

                <ConfidenceBar
                  label="Melanocytic nevus"
                  confidence={0.87}
                  level="monitor"
                />

                <p className="rounded-xl bg-[#16A34A]/10 px-3 py-2 text-xs text-[#15803D] dark:text-[#4ADE80]">
                  No concerning signs detected. Check again in 3 months.
                </p>

                <p className="text-[10px] leading-snug text-[var(--muted)]">
                  {APP_CONFIG.disclaimer[locale]}
                </p>
              </div>

              {/* Floating mini-cards */}
              <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-black/5 dark:border-white/10 bg-[var(--surface)] px-3.5 py-2.5 shadow-lg absolute -left-8 bottom-16">
                <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
                <span className="text-xs font-semibold text-[var(--ink)]">
                  Change detected: +3%
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-black/5 dark:border-white/10 bg-[var(--surface)] px-3.5 py-2.5 shadow-lg absolute -right-6 top-16">
                <Bell className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[var(--ink)]">
                  Recheck in 3 months
                </span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Phase 1 Shared UI Component Kit Verification */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="coral">{t("phaseBadge")}</Badge>
              <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                {t("previewTitle")}
              </h2>
              <p className="text-sm text-[var(--muted)] mt-1">
                {t("previewSubtitle")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Status Badges + Confidence Bars + Stepper */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Triage Badges, Confidence &amp; Stepper</CardTitle>
                <CardDescription>
                  Consistent risk semantics and automatic low-confidence (&lt; 60%) fallback.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  <TriageStatusBadge level="monitor" />
                  <TriageStatusBadge level="check_soon" />
                  <TriageStatusBadge level="see_doctor" />
                  <TriageStatusBadge level="uncertain" />
                  <ReviewStatusBadge status="pending" />
                  <ReviewStatusBadge status="reviewed" />
                </div>

                <div className="space-y-4">
                  <ConfidenceBar
                    label="Melanocytic nevus (possible)"
                    confidence={0.86}
                    level="monitor"
                  />
                  <ConfidenceBar
                    label="Basal cell carcinoma (possible)"
                    confidence={0.74}
                    level="see_doctor"
                  />
                  <ConfidenceBar
                    label="Low-confidence example"
                    confidence={0.44}
                    level="monitor"
                  />
                </div>

                <div className="space-y-3 pt-2 border-t border-black/5 dark:border-white/10">
                  <Stepper
                    currentStepIndex={stepIndex}
                    steps={[
                      { id: "spot", label: "Lesion" },
                      { id: "map", label: "Body Map" },
                      { id: "photo", label: "Capture" },
                      { id: "abcde", label: "Questions" },
                      { id: "result", label: "Analysis" },
                    ]}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    >
                      Previous Step
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setStepIndex((i) => Math.min(4, i + 1))}
                    >
                      Next Step
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Interactive Body Map */}
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Interactive Body Map</CardTitle>
                <CardDescription>
                  Selected:{" "}
                  <strong className="text-[var(--ink)]">{selectedPin.label}</strong> (
                  {selectedPin.region})
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BodyMap
                  pins={DEMO_PINS}
                  selectedPinId={selectedPin.id}
                  onSelectPin={setSelectedPin}
                />
              </CardContent>
            </Card>
          </div>

          {/* CompareSlider + EmptyState + Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Timeline Compare Slider</CardTitle>
                <CardDescription>
                  Drag or use Left/Right arrow keys to inspect change over time.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CompareSlider
                  beforeLabel="Sep 2026"
                  afterLabel="Dec 2026 (+6%)"
                  beforeContent={
                    <div className="h-full w-full flex items-center justify-center bg-[#f1d3be] dark:bg-slate-800">
                      <LesionPreview seed={3} lesionClass="nv" className="h-36 w-36" />
                    </div>
                  }
                  afterContent={
                    <div className="h-full w-full flex items-center justify-center bg-[#ecc8b0] dark:bg-slate-700">
                      <LesionPreview
                        seed={3}
                        lesionClass="akiec"
                        showReticle
                        className="h-40 w-40"
                      />
                    </div>
                  }
                />
              </CardContent>
            </Card>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <EmptyState
                icon={<FileSearch className="h-5 w-5" aria-hidden="true" />}
                title="No lesions logged yet"
                description="Mark your first spot on the body map to start building a visual timeline."
                action={
                  <Link
                    href="/dashboard/user"
                    className={buttonVariants({ variant: "primary", size: "sm" })}
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Add First Spot
                  </Link>
                }
              />
              <CardSkeleton />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
