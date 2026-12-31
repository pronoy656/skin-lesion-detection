"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ImagePlus,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { APP_CONFIG, type AppLocale } from "@/config/app";
import { LESION_CLASSES, MODEL_CONFIG } from "@/config/model";
import { SAMPLE_GUEST_SCAN_PRESETS } from "@/mocks/public-content";
import { evaluateTriage, triageFromAnswers } from "@/lib/triage";
import { readPhoto } from "@/lib/photo";
import { LesionPreview } from "@/components/LesionPreview";
import { PageShell } from "@/components/layout/PageShell";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { TriageStatusBadge } from "@/components/ui/status-badge";
import { Stepper } from "@/components/ui/stepper";
import { cn } from "@/lib/utils";

const ABCDE_HINT = ["Asymmetry", "Border", "Colour", "> 6 mm", "Evolving"];

export default function GuestScanPage() {
  const locale = useLocale() as AppLocale;
  const tPages = useTranslations("pages");
  const tTriage = useTranslations("triage");
  const [selectedPreset, setSelectedPreset] = React.useState(SAMPLE_GUEST_SCAN_PRESETS[0]);
  const [uploadedUrl, setUploadedUrl] = React.useState<string | undefined>(undefined);
  const [abcdeCount, setAbcdeCount] = React.useState(0);
  const [hasRedFlags, setHasRedFlags] = React.useState(false);
  const [showResult, setShowResult] = React.useState(false);
  const [whyOpen, setWhyOpen] = React.useState(false);
  const [uploadError, setUploadError] = React.useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Clear the input so choosing the same file again (after picking a sample
    // or fixing a rejected file) still fires onChange.
    e.target.value = "";
    if (!file) return;
    try {
      // readPhoto rejects files that are not readable images, so a corrupt or
      // mislabelled file shows an error instead of a broken preview.
      setUploadedUrl(await readPhoto(file));
      setUploadError(false);
      setShowResult(false);
    } catch {
      setUploadError(true);
    }
  };

  // An uploaded photo must never get the selected sample's result.
  const triage = uploadedUrl ? triageFromAnswers(abcdeCount, hasRedFlags, locale === "bn") : evaluateTriage({
    imageValid: selectedPreset.quality !== "poor",
    predictedClass: selectedPreset.lesionClass,
    confidence: selectedPreset.confidence,
    abcdePositiveCount: abcdeCount,
    hasRedFlags,
  });

  const classInfo = LESION_CLASSES[selectedPreset.lesionClass];
  const isLowConfidence = selectedPreset.confidence < MODEL_CONFIG.confidenceThreshold;

  const runCheck = () => {
    setShowResult(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <PageShell>
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dot-ground opacity-60 [mask-image:radial-gradient(ellipse_70%_80%_at_80%_0%,black,transparent_70%)]"
        />
        <div className="page-wrap relative grid grid-cols-1 gap-8 pt-10 pb-10 sm:pt-14 lg:grid-cols-12 lg:items-end">
          <div className="space-y-5 lg:col-span-7">
            <p className="eyebrow enter">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Guest quick scan · Not saved
            </p>
            <h1 className="display-2 enter [animation-delay:60ms]">{tPages("guestTitle")}</h1>
            <p className="lede enter max-w-2xl [animation-delay:120ms]">{tPages("guestSub")}</p>
          </div>
          <div className="enter lg:col-span-5 [animation-delay:160ms]">
            <Stepper
              currentStepIndex={showResult ? 2 : 0}
              steps={[
                { id: "capture", label: "Photo & sample" },
                { id: "safety", label: "ABCDE & red flags" },
                { id: "result", label: "Next step" },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14 lg:py-16">
        <div className="page-wrap">
          {!showResult ? (
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
              {/* Step 1 */}
              <div className="space-y-6 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-soft)] sm:p-8 lg:col-span-7">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary)]">Step 1</p>
                  <h2 className="display-3">Upload or choose a sample spot</h2>
                  <p className="text-sm text-[var(--muted)]">
                    Photos stay in your browser session for guest checks and are not saved.
                  </p>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
                  <label className="group flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[var(--line-strong)] bg-[var(--surface-subtle)] p-6 text-center transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-tint)] focus-within:border-[var(--primary)]">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--primary)] shadow-[var(--shadow-soft)] transition-transform group-hover:-translate-y-0.5">
                      <ImagePlus className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-semibold">Upload JPG or PNG</span>
                    <span className="text-xs text-[var(--muted)]">Bright indirect light, 10–15 cm away</span>
                    <input type="file" accept="image/jpeg,image/png" onChange={handleUpload} className="sr-only" />
                    <span className="text-xs font-semibold text-[#a16207] dark:text-[#fcd34d]">
                      {locale === "bn" ? "ডেমো: আপলোড করা ছবি এখনো AI বিশ্লেষণ করে না" : "Demo: the AI doesn't analyse uploaded photos yet"}
                    </span>
                    {uploadError && (
                      <span role="alert" className="text-xs font-semibold text-[#b91c1c] dark:text-[#fca5a5]">
                        {locale === "bn" ? "ফাইলটি ছবি হিসেবে পড়া যায়নি। JPG বা PNG দিন।" : "That file couldn't be read as a photo. Try a JPG or PNG."}
                      </span>
                    )}
                  </label>

                  <div className="relative">
                    <LesionPreview
                      imageUrl={uploadedUrl ?? selectedPreset.imageUrl}
                      seed={selectedPreset.seed}
                      lesionClass={selectedPreset.lesionClass}
                      showReticle
                      className="aspect-square h-auto w-full rounded-2xl"
                    />
                    <span className="absolute left-3 top-3 max-w-[85%] truncate rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                      {uploadedUrl ? "Uploaded photo" : selectedPreset.label}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold">Or try a sample</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {SAMPLE_GUEST_SCAN_PRESETS.map((preset) => {
                      const active = selectedPreset.id === preset.id && !uploadedUrl;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setUploadedUrl(undefined);
                            setUploadError(false);
                            setSelectedPreset(preset);
                          }}
                          className={cn(
                            "flex min-h-12 items-center gap-3 rounded-2xl border p-2 pr-3 text-left text-[13px] font-medium transition-colors cursor-pointer",
                            active
                              ? "border-[var(--primary)] bg-[var(--primary-tint)] text-[var(--ink)]"
                              : "border-[var(--line-strong)] text-[var(--ink-2)] hover:border-[var(--ink)]"
                          )}
                        >
                          <LesionPreview
                            imageUrl={preset.imageUrl}
                            seed={preset.seed}
                            lesionClass={preset.lesionClass}
                            className="h-10 w-10 rounded-xl border-0"
                          />
                          <span className="leading-snug">{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="space-y-6 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-soft)] sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary)]">Step 2</p>
                  <h2 className="display-3">Quick safety check</h2>
                  <p className="text-sm text-[var(--muted)]">Red-flag symptoms override the AI score to keep you safe.</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="abcde-count" className="text-sm font-semibold">
                      Positive ABCDE signs observed
                    </label>
                    <span className="font-heading text-2xl font-semibold tabular-nums">
                      {abcdeCount}
                      <span className="text-base text-[var(--muted)]">/5</span>
                    </span>
                  </div>
                  <input
                    id="abcde-count"
                    type="range"
                    min={0}
                    max={5}
                    value={abcdeCount}
                    onChange={(e) => setAbcdeCount(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-[var(--primary)]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {ABCDE_HINT.map((h, i) => (
                      <span
                        key={h}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                          i < abcdeCount
                            ? "bg-[var(--primary)] text-[var(--primary-ink)]"
                            : "bg-[var(--surface-subtle)] text-[var(--muted)]"
                        )}
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <label
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed transition-colors",
                    hasRedFlags
                      ? "border-[#DC2626]/50 bg-[#DC2626]/[0.07]"
                      : "border-[var(--line-strong)] hover:border-[var(--ink)]"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={hasRedFlags}
                    onChange={(e) => setHasRedFlags(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#DC2626]"
                  />
                  <span>
                    <strong className="text-[#B91C1C] dark:text-[#F87171]">Red flag:</strong> spot is bleeding,
                    painful, growing rapidly, or newly appeared after age 30.
                  </span>
                </label>

                <Button className="w-full" size="lg" onClick={runCheck}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {tPages("runGuestCheck")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Result card */}
                <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-lift)] lg:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-raised)] px-5 py-4 sm:px-8">
                    <span className="text-xs text-[var(--muted)]">
                      {uploadedUrl
                        ? locale === "bn" ? "ডেমো · AI বিশ্লেষণ হয়নি" : "Demo · no AI analysis"
                        : `Sample result · ${MODEL_CONFIG.modelName} ${MODEL_CONFIG.version}`}
                    </span>
                    <TriageStatusBadge level={triage.level} labelOverride={uploadedUrl ? triage.label : tTriage(triage.level)} />
                  </div>

                  <div className="grid grid-cols-1 gap-8 p-5 sm:p-8 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <LesionPreview
                        imageUrl={uploadedUrl ?? selectedPreset.imageUrl}
                        seed={selectedPreset.seed}
                        lesionClass={selectedPreset.lesionClass}
                        showReticle
                        className="aspect-square h-auto w-full rounded-[1.25rem]"
                      />
                    </div>
                    <div className="space-y-5 md:col-span-7">
                      <h2 className="display-3">
                        {uploadedUrl
                          ? locale === "bn"
                            ? "আপনার ছবি বিশ্লেষণ করা হয়নি"
                            : "Your photo was not analysed"
                          : isLowConfidence
                          ? locale === "bn"
                            ? "আমরা আত্মবিশ্বাসের সাথে বিশ্লেষণ করতে পারিনি"
                            : "We couldn't analyze this confidently"
                          : `${locale === "bn" ? classInfo.patientNameBn : classInfo.patientName} (${
                              locale === "bn" ? "সম্ভাব্য" : "Possible"
                            })`}
                      </h2>
                      {!uploadedUrl && (
                        <ConfidenceBar
                          label={classInfo.technicalName}
                          confidence={selectedPreset.confidence}
                          level={triage.level}
                        />
                      )}
                      <p className="text-[15px] leading-relaxed text-[var(--muted)]">
                        {uploadedUrl
                          ? locale === "bn"
                            ? "এটি একটি ডেমো, এখানে আসল AI নেই। নিচের পরামর্শ শুধু আপনার দেওয়া উত্তরের ভিত্তিতে।"
                            : "This is a demo with no real AI connected. The advice below comes only from the answers you gave."
                          : isLowConfidence
                          ? "Photo clarity or confidence fell below 60%. Retake in brighter, even light or consult a qualified dermatologist."
                          : classInfo.shortDescription}
                      </p>

                      <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                              Next step
                            </p>
                            <p className="font-heading text-lg font-semibold tracking-tight">{triage.label}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setWhyOpen((v) => !v)}
                            aria-expanded={whyOpen}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--primary-tint)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] cursor-pointer"
                          >
                            Why?
                            <ChevronDown
                              className={cn("h-3.5 w-3.5 transition-transform", whyOpen && "rotate-180")}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                        <p className="mt-2 text-sm text-[var(--muted)]">{triage.message}</p>
                        <div
                          className={cn(
                            "grid transition-[grid-template-rows] duration-300",
                            whyOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          )}
                        >
                          <div className="overflow-hidden">
                            <ul className="mt-3 space-y-1 border-t border-[var(--line)] pt-3 text-sm text-[var(--muted)]">
                              {triage.reasons.map((r) => (
                                <li key={r}>• {r}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-[var(--line)] px-5 py-5 sm:flex-row sm:px-8">
                    <Button variant="outline" size="lg" onClick={() => setShowResult(false)} className="w-full sm:w-auto">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Scan another spot
                    </Button>
                    <Link
                      href="/dermatologists"
                      className={buttonVariants({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
                    >
                      Find a verified dermatologist
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* Side */}
                <div className="space-y-5 lg:col-span-4">
                  <div className="space-y-5 rounded-[var(--radius-card)] bg-[var(--band)] p-6 text-[var(--band-ink)] sm:p-8">
                    <ShieldCheck className="h-6 w-6 text-[#8fd0ff]" aria-hidden="true" />
                    <p className="font-heading text-2xl font-semibold tracking-tight">
                      Save this spot and track it over time.
                    </p>
                    <p className="text-sm leading-relaxed text-[var(--band-muted)]">
                      Create a free account to pin it on your body map and get a 3-month recheck reminder.
                    </p>
                    <Link
                      href="/dashboard/user"
                      className={buttonVariants({ variant: "inverse", size: "lg", className: "w-full" })}
                    >
                      Save in patient app
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="space-y-3 rounded-[var(--radius-card)] border border-[#DC2626]/25 bg-[#DC2626]/[0.05] p-6 text-sm leading-relaxed">
                    <p className="font-semibold text-[var(--ink)]">{APP_CONFIG.disclaimer[locale]}</p>
                    <p className="flex items-start gap-2 text-[#B91C1C] dark:text-[#FCA5A5]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      {APP_CONFIG.urgentCareNotice[locale]}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}

