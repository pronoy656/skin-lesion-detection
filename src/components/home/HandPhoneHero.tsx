"use client";

import * as React from "react";
import { CheckCircle2, ChevronRight, Info, Layers, Lightbulb, MapPin, ScanLine, ShieldCheck, Maximize2, User } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { SKIN_PHOTOS, SkinPhoto } from "@/components/home/SkinPhoto";
import { cn } from "@/lib/utils";

/** Design size of the phone screen; it is scaled to fit the photographed phone. */
const SCREEN_W = 300;
const SCREEN_H = 709; // 538 × 1272 screen in the 1024 × 1536 photo

const TEXT = {
  en: {
    scanDone: "Scan complete",
    match: "match",
    level: "Monitor at home",
    title: "Common mole",
    sub: "Looks typical. Re-check in 3 months.",
    details: "Details",
    rows: [
      ["Lesion type", "Melanocytic nevus"],
      ["Confidence", "87%"],
      ["Size", "~ 4.2 mm"],
      ["Location", "Left arm"],
    ],
    recTitle: "Next step",
    recBody: "Re-scan in 3 months to track any change.",
    again: "Scan again",
    alt: "A hand holding a phone running a DermaScan AI skin check",
  },
  bn: {
    scanDone: "স্ক্যান সম্পূর্ণ",
    match: "মিল",
    level: "বাসায় পর্যবেক্ষণ",
    title: "সাধারণ তিল",
    sub: "স্বাভাবিক দেখাচ্ছে। ৩ মাস পর আবার দেখুন।",
    details: "বিস্তারিত",
    rows: [
      ["দাগের ধরন", "মেলানোসাইটিক নেভাস"],
      ["আত্মবিশ্বাস", "৮৭%"],
      ["আকার", "~ ৪.২ মিমি"],
      ["অবস্থান", "বাম বাহু"],
    ],
    recTitle: "পরবর্তী পদক্ষেপ",
    recBody: "পরিবর্তন দেখতে ৩ মাস পর আবার স্ক্যান করুন।",
    again: "আবার স্ক্যান",
    alt: "হাতে ধরা ফোনে DermaScan AI দিয়ে ত্বক পরীক্ষা",
  },
} as const;

const ROW_ICONS = [Layers, ShieldCheck, Maximize2, MapPin];

export function HandPhoneHero({ locale = "en", className }: { locale?: "en" | "bn"; className?: string }) {
  const tx = TEXT[locale];
  const screenRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState<number | null>(null);

  React.useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / SCREEN_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className={cn("relative mx-auto aspect-[2/3] w-[min(100%,360px)] sm:w-[420px]", className)}>
      {/* glow behind the phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[8%] h-[70%] w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/hero-hand-phone.webp"
        alt={tx.alt}
        width={1024}
        height={1536}
        fetchPriority="high"
        className="absolute inset-0 block h-full w-full select-none [mask-image:linear-gradient(to_right,transparent,black_10%)]"
        draggable={false}
      />

      {/* our own screen, laid over the photographed one */}
      <div
        ref={screenRef}
        aria-hidden="true"
        className="absolute left-[23.6%] top-[7.8%] h-[82.9%] w-[52.7%] overflow-hidden rounded-[11%/4.7%] bg-[#f6f9ff] [--s:0.63] sm:[--s:0.74]"
        style={scale ? ({ "--s": scale } as React.CSSProperties) : undefined}
      >
        <div
          className="absolute left-0 top-0 origin-top-left text-[#0f1b2d]"
          style={{ width: SCREEN_W, height: SCREEN_H, transform: "scale(var(--s))" }}
        >
          {/* status bar */}
          <div className="flex h-[46px] items-center justify-between px-[26px] pt-[6px] text-[13px] font-semibold">
            <span>9:41</span>
            <span className="h-[24px] w-[86px] rounded-full bg-[#0b0f17]" />
            <span className="flex items-center gap-[4px]">
              <span className="flex items-end gap-[1.5px]">
                {[4, 6, 8, 10].map((h) => (
                  <span key={h} className="w-[3px] rounded-[1px] bg-[#0f1b2d]" style={{ height: h }} />
                ))}
              </span>
              <span className="ml-[2px] h-[10px] w-[20px] rounded-[3px] border-[1.5px] border-[#0f1b2d] p-[1px]">
                <span className="block h-full w-[80%] rounded-[1px] bg-[#0f1b2d]" />
              </span>
            </span>
          </div>

          {/* app bar */}
          <div className="flex items-center justify-between px-[16px] pt-[8px]">
            <span className="flex items-center gap-[8px]">
              <BrandMark className="h-[30px] w-[30px] rounded-[9px]" />
              <span className="text-[16px] font-semibold tracking-tight">
                Derma<span className="text-[#0b72e0]">Scan</span> AI
              </span>
            </span>
            <span className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[#e3f0ff] text-[#0b5fc0]">
              <User className="h-[16px] w-[16px]" />
            </span>
          </div>

          {/* viewfinder */}
          <div className="relative mx-[14px] mt-[12px] h-[180px] overflow-hidden rounded-[20px]">
            <SkinPhoto src={SKIN_PHOTOS.moleClinical} alt="" zoom={1.35} focus="50% 48%" priority className="h-full w-full" />
            <div className="pointer-events-none absolute inset-x-[62px] inset-y-[26px]">
              <span className="absolute left-0 top-0 h-[22px] w-[22px] rounded-tl-[10px] border-l-[2.5px] border-t-[2.5px] border-white" />
              <span className="absolute right-0 top-0 h-[22px] w-[22px] rounded-tr-[10px] border-r-[2.5px] border-t-[2.5px] border-white" />
              <span className="absolute bottom-0 left-0 h-[22px] w-[22px] rounded-bl-[10px] border-b-[2.5px] border-l-[2.5px] border-white" />
              <span className="absolute bottom-0 right-0 h-[22px] w-[22px] rounded-br-[10px] border-b-[2.5px] border-r-[2.5px] border-white" />
            </div>
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="scan-line h-[60px] w-full bg-gradient-to-b from-transparent via-[#7cc4ff]/50 to-transparent" />
            </div>
            <span className="absolute bottom-[10px] left-1/2 flex -translate-x-1/2 items-center gap-[5px] whitespace-nowrap rounded-full bg-[#0b3a8f]/55 px-[10px] py-[4px] text-[10px] font-semibold text-white backdrop-blur">
              <ScanLine className="h-[11px] w-[11px]" />
              {tx.scanDone}
              <CheckCircle2 className="h-[11px] w-[11px]" />
            </span>
          </div>

          {/* result */}
          <div className="mx-[14px] mt-[10px] flex items-center gap-[12px] rounded-[18px] bg-[linear-gradient(135deg,#e8f3ff,#f4f9ff)] p-[12px] ring-1 ring-[#d6e8fb]">
            <div className="relative h-[78px] w-[78px] shrink-0">
              <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
                <defs>
                  <linearGradient id="hp-ring" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2f9bff" />
                    <stop offset="100%" stopColor="#0b5fc0" />
                  </linearGradient>
                </defs>
                <circle cx="40" cy="40" r="33" fill="none" stroke="#d3e6fb" strokeWidth="7" />
                <circle
                  cx="40"
                  cy="40"
                  r="33"
                  fill="none"
                  stroke="url(#hp-ring)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 33 * 0.87} ${2 * Math.PI * 33}`}
                />
              </svg>
              <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                <span className="text-[20px] font-bold tracking-tight">{locale === "bn" ? "৮৭%" : "87%"}</span>
                <span className="mt-[3px] text-[10px] text-[#5e6b7e]">{tx.match}</span>
              </span>
            </div>
            <div className="min-w-0 border-l border-[#cfe2f7] pl-[12px]">
              <span className="inline-flex items-center gap-[4px] rounded-full bg-[#dcf6ea] px-[8px] py-[3px] text-[10px] font-semibold text-[#0f8a5f]">
                <span className="h-[6px] w-[6px] rounded-full bg-[#16a34a]" />
                {tx.level}
              </span>
              <p className="mt-[5px] text-[17px] font-bold leading-tight tracking-tight">{tx.title}</p>
              <p className="mt-[3px] text-[11px] leading-snug text-[#475569]">{tx.sub}</p>
            </div>
          </div>

          {/* details */}
          <div className="mx-[14px] mt-[10px] rounded-[18px] bg-white px-[12px] pb-[6px] pt-[10px] shadow-[0_6px_18px_-12px_rgba(11,58,143,0.35)] ring-1 ring-[#e3ebf6]">
            <div className="flex items-center justify-between border-b border-[#eef2f8] pb-[8px]">
              <span className="flex items-center gap-[7px] text-[13px] font-semibold">
                <Info className="h-[15px] w-[15px] text-[#0b72e0]" />
                {tx.details}
              </span>
              <ChevronRight className="h-[14px] w-[14px] text-[#94a3b8]" />
            </div>
            {tx.rows.map(([k, v], i) => {
              const Icon = ROW_ICONS[i];
              return (
                <div key={k} className={cn("flex items-center gap-[9px] py-[6px] text-[11.5px]", i < 3 && "border-b border-[#f1f5fa]")}>
                  <Icon className="h-[14px] w-[14px] shrink-0 text-[#0b72e0]" />
                  <span className="text-[#475569]">{k}</span>
                  <span className="ml-auto truncate font-medium">{v}</span>
                </div>
              );
            })}
          </div>

          {/* recommendation */}
          <div className="mx-[14px] mt-[10px] flex items-center gap-[10px] rounded-[18px] bg-[#e3f0ff] px-[12px] py-[10px]">
            <Lightbulb className="h-[20px] w-[20px] shrink-0 text-[#0b72e0]" />
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-semibold text-[#0b5fc0]">{tx.recTitle}</span>
              <span className="block text-[10.5px] leading-snug text-[#334155]">{tx.recBody}</span>
            </span>
            <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-[#0b72e0] text-white">
              <ChevronRight className="h-[14px] w-[14px]" />
            </span>
          </div>

          {/* action */}
          <div className="mx-[14px] mt-[10px] flex h-[42px] items-center justify-center gap-[8px] rounded-full bg-[linear-gradient(180deg,#2f9bff,#0b72e0)] text-[13.5px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(64,156,255,0.8)]">
            <ScanLine className="h-[16px] w-[16px]" />
            {tx.again}
          </div>

          {/* home indicator */}
          <span className="absolute bottom-[8px] left-1/2 h-[4px] w-[110px] -translate-x-1/2 rounded-full bg-[#0f1b2d]" />
        </div>
      </div>
    </div>
  );
}
