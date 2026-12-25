"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { APP_CONFIG, isDoctorPage } from "@/config/app";
import { BrandMark } from "@/components/layout/BrandMark";
import { LocaleToggle } from "@/components/layout/LocaleToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteNavbar() {
  const t = useTranslations("common");
  const tFooter = useTranslations("footer");
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  const navLinks = [
    { href: "/for-patients", label: t("forPatients") },
    { href: "/learn", label: t("learn") },
    { href: "/dermatologists", label: t("dermatologists") },
    { href: "/about-ai", label: t("aboutAi") },
  ];

  const forDoctor = isDoctorPage(pathname);
  const loginHref = forDoctor ? "/login?role=doctor" : "/login";
  const cta = forDoctor
    ? { href: "/dashboard/doctor", label: t("openDoctorDesk") }
    : { href: "/scan", label: t("startSkinCheck") };

  const secondaryLinks = [
    { href: "/how-it-works", label: t("howItWorks") },
    { href: "/faq", label: tFooter("faq") },
    { href: "/for-dermatologists", label: tFooter("forDoctors") },
    { href: "/privacy", label: tFooter("privacy") },
    { href: "/contact", label: tFooter("contact") },
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu whenever the route changes (render-time state adjustment).
  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
  }

  React.useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--bg)]"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300",
          scrolled || mobileOpen
            ? "border-b border-[var(--line)] bg-[var(--glass)] backdrop-blur-xl"
            : "border-b border-transparent bg-[var(--bg)]/0"
        )}
      >
        <div className="page-wrap relative flex h-16 sm:h-[4.5rem] items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 rounded-xl" aria-label={`${APP_CONFIG.name} home`}>
            <BrandMark />
            <span className="whitespace-nowrap font-heading text-[1.15rem] font-semibold tracking-tight text-[var(--ink)]">
              {APP_CONFIG.name}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden flex-1 justify-center lg:flex"
            aria-label="Primary navigation"
          >
            <div className="flex items-center gap-0.5 rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] p-1 shadow-[0_1px_2px_rgba(16,24,40,0.04)] backdrop-blur-md">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[14.5px] transition-all duration-200 xl:px-4",
                    active
                      ? "bg-[var(--surface)] font-semibold text-[var(--primary)] shadow-[0_1px_2px_rgba(16,24,40,0.06),0_6px_16px_-6px_rgba(11,58,143,0.28)] ring-1 ring-[color-mix(in_srgb,var(--primary)_22%,var(--line))]"
                      : "text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                  )}
                >
                  {active && (
                    <span aria-hidden="true" className="relative flex h-1.5 w-1.5">
                      <span className="absolute inset-0 animate-ping rounded-full bg-[var(--primary-bright)] opacity-60 [animation-iteration-count:2]" />
                      <span className="relative h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                    </span>
                  )}
                  {item.label}
                </Link>
              );
            })}
            </div>
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <LocaleToggle className="hidden sm:inline-flex lg:hidden xl:inline-flex" />
            <ThemeToggle />
            <Link
              href={loginHref}
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "hidden xl:inline-flex",
              })}
            >
              {t("login")}
            </Link>
            <Link
              href={cta.href}
              className={buttonVariants({
                variant: "primary",
                size: "sm",
                className: "hidden md:inline-flex",
              })}
            >
              {cta.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
            >
              {mobileOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>
        {/* reading progress */}
        <span aria-hidden="true" className="scroll-progress pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] bg-[linear-gradient(90deg,var(--primary-bright),var(--primary))]" />
      </header>

      {/* Mobile full-screen menu */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="menu-in fixed inset-x-0 bottom-0 top-16 sm:top-[4.5rem] z-40 overflow-y-auto bg-[var(--bg)] lg:hidden"
        >
          <div className="page-wrap flex min-h-full flex-col py-6">
            <nav className="flex flex-col" aria-label="Mobile navigation">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "-mx-3 flex items-center justify-between rounded-2xl px-3 py-4 font-heading text-2xl font-semibold tracking-tight transition-colors",
                    isActive(item.href)
                      ? "bg-[var(--primary-tint)] text-[var(--primary)]"
                      : "text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    {isActive(item.href) && <span aria-hidden="true" className="h-6 w-1 rounded-full bg-[var(--primary)]" />}
                    {item.label}
                  </span>
                  {isActive(item.href) ? (
                    <span className="rounded-full bg-[var(--primary)] px-2.5 py-1 text-[11px] font-semibold text-white">
                      {t("youAreHere")}
                    </span>
                  ) : (
                    <ArrowUpRight className="h-5 w-5 text-[var(--muted)]" aria-hidden="true" />
                  )}
                </Link>
              ))}
            </nav>

            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-1">
              {secondaryLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-auto space-y-3 pt-8">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--muted)]">{t("languageLabel")}</span>
                <LocaleToggle />
              </div>
              <Link
                href={cta.href}
                onClick={() => setMobileOpen(false)}
                className={buttonVariants({ variant: "primary", size: "lg", className: "w-full" })}
              >
                {cta.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={loginHref}
                onClick={() => setMobileOpen(false)}
                className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}
              >
                {t("login")}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
