"use client";

import * as React from "react";
import { BatteryFull, ChevronLeft, Info, Signal, SwitchCamera, Wifi, Zap } from "lucide-react";
import { SKIN_PHOTOS, SkinPhoto } from "@/components/home/SkinPhoto";
import { cn } from "@/lib/utils";

const REGIONS = {
  en: ["Face", "Neck", "Chest", "Arm", "Back", "Hand", "Leg"],
  bn: ["মুখ", "গলা", "বুক", "হাত", "পিঠ", "তালু", "পা"],
};

/**
 * A live HTML phone showing DermaScan's camera screen mid-scan:
 * body-region chips, the viewfinder over a spot, and the result sheet.
 */
export function PhoneScanMock({ locale = "en", className }: { locale?: "en" | "bn"; className?: string }) {
  const [region, setRegion] = React.useState(3);
  const bn = locale === "bn";

  return (
    <div className={cn("relative mx-auto w-[min(300px,100%)] sm:w-[320px]", className)}>
      {/* glow under the phone */}
      <div
        aria-hidden="true"
        className="absolute inset-x-6 top-16 bottom-0 rounded-[3rem] bg-[var(--primary-bright)] opacity-40 blur-3xl"
      />

      {/* bezel */}
      <div className="relative rounded-[3.1rem] bg-[linear-gradient(145deg,#3a4a63,#0b1322_40%,#1f2b40)] p-[9px] shadow-[0_40px_80px_-30px_rgba(10,40,90,0.55),inset_0_0_0_1.5px_rgba(255,255,255,0.12)]">
        {/* side buttons */}
        <span aria-hidden="true" className="absolute -left-[3px] top-28 h-14 w-[3px] rounded-l bg-[#1f2b40]" />
        <span aria-hidden="true" className="absolute -right-[3px] top-36 h-20 w-[3px] rounded-r bg-[#1f2b40]" />

        {/* screen */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-[linear-gradient(180deg,#1f8bff_0%,#3fa6ff_42%,#8cccff_100%)] text-white">
          {/* status bar */}
          <div className="relative flex items-center justify-between px-7 pt-3.5 text-[12px] font-semibold">
            <span>9:41</span>
            <span aria-hidden="true" className="absolute left-1/2 top-2.5 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
            <span className="flex items-center gap-1">
              <Signal className="h-3.5 w-3.5" aria-hidden="true" />
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              <BatteryFull className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          {/* app bar */}
          <div className="mt-4 flex items-center justify-between px-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30 backdrop-blur">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">{bn ? "এআই স্কিন চেক" : "AI Skin Check"}</span>
            <span className="flex gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30 backdrop-blur">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30 backdrop-blur">
                <SwitchCamera className="h-4 w-4" aria-hidden="true" />
              </span>
            </span>
          </div>

          {/* region chips */}
          <div className="mt-5 flex flex-wrap justify-center gap-1.5 px-4">
            {REGIONS[locale].map((r, i) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(i)}
                aria-pressed={region === i}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer",
                  region === i
                    ? "bg-white text-[#0b5fc0] shadow-[0_6px_16px_-6px_rgba(0,40,100,0.5)]"
                    : "bg-white/20 text-white ring-1 ring-white/35 hover:bg-white/30"
                )}
              >
                {r}
              </button>
            ))}
          </div>

          {/* viewfinder */}
          <div className="relative mx-4 mt-4 aspect-square overflow-hidden rounded-[1.75rem] ring-1 ring-white/40">
            <SkinPhoto src={SKIN_PHOTOS.moleClinical} alt={bn ? "ক্যামেরায় একটি তিল" : "A mole in the camera view"} zoom={1.45} focus="50% 48%" priority className="h-full w-full" />
            {/* corner brackets */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-[18%]">
              <span className="absolute left-0 top-0 h-6 w-6 rounded-tl-xl border-l-[3px] border-t-[3px] border-white" />
              <span className="absolute right-0 top-0 h-6 w-6 rounded-tr-xl border-r-[3px] border-t-[3px] border-white" />
              <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-xl border-b-[3px] border-l-[3px] border-white" />
              <span className="absolute bottom-0 right-0 h-6 w-6 rounded-br-xl border-b-[3px] border-r-[3px] border-white" />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="scan-line h-20 w-full bg-gradient-to-b from-transparent via-[#7cc4ff]/55 to-transparent" />
            </div>
            <span className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/45 px-3 py-1 text-[10px] font-semibold backdrop-blur">
              {bn ? "স্থির রাখুন · আলো ভালো" : "Hold steady · Good light"}
            </span>
          </div>

          {/* result sheet */}
          <div className="mx-3 mt-4 rounded-[1.6rem] bg-white p-4 text-[#0f1b2d] shadow-[0_-10px_30px_-12px_rgba(0,40,100,0.35)]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5e6b7e]">
                {bn ? "সম্ভাব্য মিল" : "Possible match"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#16a34a]/10 px-2 py-0.5 text-[10px] font-semibold text-[#15803d]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                {bn ? "বাসায় পর্যবেক্ষণ" : "Monitor at home"}
              </span>
            </div>
            <div className="mt-1.5 flex items-end justify-between">
              <span className="text-[17px] font-semibold tracking-tight">{bn ? "সাধারণ তিল" : "Common mole"}</span>
              <span className="text-[22px] font-semibold tracking-tight text-[#0b72e0]">87%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e3f0ff]">
              <div className="h-full w-[87%] rounded-full bg-[linear-gradient(90deg,#2f9bff,#0b72e0)]" />
            </div>
            <p className="mt-2.5 flex items-start gap-1.5 text-[10.5px] leading-snug text-[#5e6b7e]">
              <Info className="mt-px h-3 w-3 shrink-0" aria-hidden="true" />
              {bn ? "এটি রোগ নির্ণয় নয়। ৩ মাস পর আবার পরীক্ষা করুন।" : "Not a diagnosis. Re-check in 3 months."}
            </p>
          </div>

          {/* shutter */}
          <div className="flex justify-center pb-6 pt-5">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/25 ring-1 ring-white/60 backdrop-blur">
              <span className="h-12 w-12 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#bfe2ff_35%,#2f9bff_75%,#0b5fc0)] shadow-[0_0_30px_6px_rgba(120,190,255,0.8)]" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
