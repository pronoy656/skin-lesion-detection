"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Info, Menu, ShieldCheck, Stethoscope, User, X } from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { BrandMark } from "@/components/layout/BrandMark";
import { LocaleToggle } from "@/components/layout/LocaleToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ROLE_META, usePlatform } from "@/context/PlatformContext";
import { Initials, focusRing, useTx } from "@/components/dashboards/kit";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/lesion";

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  /** tone of the badge: "alert" for things that need action */
  badgeTone?: "alert" | "neutral";
}

interface DashboardShellProps {
  role: UserRole;
  userName: string;
  userSubtitle: string;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
}

const ROLES: UserRole[] = ["user", "doctor", "admin"];

const ROLE_TEXT: Record<UserRole, { en: string; bn: string; portalEn: string; portalBn: string; Icon: typeof User }> = {
  user: { en: "Patient", bn: "রোগী", portalEn: "My skin health", portalBn: "আমার ত্বকের স্বাস্থ্য", Icon: User },
  doctor: { en: "Doctor", bn: "ডাক্তার", portalEn: "Clinical review", portalBn: "ক্লিনিক্যাল রিভিউ", Icon: Stethoscope },
  admin: { en: "Admin", bn: "অ্যাডমিন", portalEn: "Operations", portalBn: "অপারেশনস", Icon: ShieldCheck },
};

export function DashboardShell({ role, userName, userSubtitle, navItems, activeTab, onSelectTab, children }: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { resetDemo, saveFailed } = usePlatform();
  const { bn, tx } = useTx();
  const roleText = ROLE_TEXT[role];
  const activeItem = navItems.find((i) => i.id === activeTab) ?? navItems[0];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const select = (id: string) => {
    onSelectTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0 });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-[var(--surface)]">
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-5">
        <Link href="/" className={cn("flex items-center gap-2.5 rounded-lg", focusRing)}>
          <BrandMark />
          <span className="font-heading text-[15px] font-bold tracking-[-0.01em] text-[var(--ink)]">{APP_CONFIG.name}</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className={cn("rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-subtle)] lg:hidden", focusRing)}
          aria-label={tx("Close menu", "মেনু বন্ধ করুন")}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pt-4" aria-label={tx("Dashboard sections", "ড্যাশবোর্ডের অংশ")}>
        <p className="px-3 pb-2 text-xs font-medium text-[var(--muted)]">{bn ? roleText.portalBn : roleText.portalEn}</p>
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => select(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150",
                    focusRing,
                    active
                      ? "bg-[var(--primary-tint)] text-[var(--primary)]"
                      : "text-[var(--ink-2)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("[&>svg]:h-[18px] [&>svg]:w-[18px]", active ? "text-[var(--primary)]" : "text-[var(--muted)]")}
                  >
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "min-w-6 rounded-full px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums",
                        item.badgeTone === "alert"
                          ? "bg-[#dc2626] text-white dark:bg-[#ef4444]"
                          : active
                            ? "bg-[var(--surface)] text-[var(--primary)]"
                            : "bg-[var(--surface-subtle)] text-[var(--ink-2)]",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-3 border-t border-[var(--line)] p-4">
        <div className="flex items-center gap-3 px-1">
          <Initials name={userName} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--ink)]">{userName}</p>
            <p className="truncate text-xs text-[var(--muted)]">{userSubtitle}</p>
          </div>
        </div>

        <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[var(--muted)]">
            <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {tx("Demo. Changes are saved only in this browser. Try each role:", "ডেমো। পরিবর্তন শুধু এই ব্রাউজারে থাকে। প্রতিটি ভূমিকা দেখুন:")}
          </p>
          {saveFailed && (
            <p role="alert" className="mt-2 text-xs font-semibold text-[#b91c1c] dark:text-[#fca5a5]">
              {tx("Browser storage is full or blocked. New changes will be lost on refresh.", "ব্রাউজারের জায়গা শেষ বা বন্ধ। রিফ্রেশ করলে নতুন পরিবর্তন হারিয়ে যাবে।")}
            </p>
          )}
          <div className="mt-2 grid grid-cols-3 gap-1">
            {ROLES.map((r) => {
              const current = pathname === ROLE_META[r].href;
              const Icon = ROLE_TEXT[r].Icon;
              return (
                <Link
                  key={r}
                  href={ROLE_META[r].href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors duration-150",
                    focusRing,
                    current
                      ? "bg-[var(--surface)] text-[var(--primary)] shadow-[0_1px_2px_rgba(15,40,80,0.08)]"
                      : "text-[var(--ink-2)] hover:text-[var(--ink)]",
                  )}
                >
                  <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                  {bn ? ROLE_TEXT[r].bn : ROLE_TEXT[r].en}
                </Link>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(tx("Delete all changes and photos saved in this browser?", "এই ব্রাউজারে রাখা সব পরিবর্তন ও ছবি মুছবেন?"))) resetDemo();
            }}
            className={cn("mt-2 w-full rounded-lg py-1 text-xs font-medium text-[var(--muted)] hover:text-[#b91c1c]", focusRing)}
          >
            {tx("Reset demo data", "ডেমো ডেটা মুছুন")}
          </button>
        </div>

        <Link
          href="/"
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-1 py-1 text-xs font-medium text-[var(--muted)] hover:text-[var(--primary)]",
            focusRing,
          )}
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          {tx("Back to website", "ওয়েবসাইটে ফিরুন")}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[var(--line)] lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label={tx("Menu", "মেনু")}>
          <div className="fixed inset-0 bg-[#071a3d]/40 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-[0_24px_60px_-12px_rgba(7,26,61,0.45)]">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={cn(
                "rounded-lg border border-[var(--line-strong)] p-2 text-[var(--ink-2)] hover:bg-[var(--surface-subtle)] lg:hidden",
                focusRing,
              )}
              aria-label={tx("Open menu", "মেনু খুলুন")}
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="min-w-0 truncate text-sm">
              <span className="hidden text-[var(--muted)] sm:inline">{bn ? roleText.portalBn : roleText.portalEn} / </span>
              <span className="font-semibold text-[var(--ink)]">{activeItem?.label}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <LocaleToggle />
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[88rem] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
