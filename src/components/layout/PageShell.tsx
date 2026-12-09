import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { ScrollReveal } from "@/components/layout/ScrollReveal";
import { cn } from "@/lib/utils";

/** Navbar + main + footer for every public page. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)]">
      <SiteNavbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <ScrollReveal />
    </div>
  );
}

/**
 * Renders a heading string with its opening words in the blue gradient,
 * the way every hero and section title is set across the site.
 */
export function Highlight({ text, ratio = 0.45 }: { text: React.ReactNode; ratio?: number }) {
  if (typeof text !== "string") return <>{text}</>;
  const words = text.trim().split(/\s+/);
  if (words.length < 3) return <span className="text-gradient">{text}</span>;
  const cut = Math.max(1, Math.round(words.length * ratio));
  return (
    <>
      <span className="text-gradient">{words.slice(0, cut).join(" ")}</span>{" "}
      <span>{words.slice(cut).join(" ")}</span>
    </>
  );
}

/** Small pill shown above headings: a blue tag + a label. */
export function PillBadge({ tag = "New", children }: { tag?: React.ReactNode; children: React.ReactNode }) {
  if (tag === null) {
    return (
      <span className="pill-badge !py-1.5 !pl-3">
        <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
        <span className="inline-flex items-center gap-1.5 pr-1">{children}</span>
      </span>
    );
  }
  return (
    <span className="pill-badge">
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">
        <Sparkles className="h-3 w-3" aria-hidden="true" />
        {tag}
      </span>
      <span className="inline-flex items-center gap-1.5 pr-1">{children}</span>
    </span>
  );
}

interface PageHeroProps {
  eyebrow?: React.ReactNode;
  tag?: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  back?: { href: string; label: string };
  /** Kept for API compatibility; heroes are always centred now. */
  narrow?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Shared top-of-page block for inner pages: centred, glowing, light blue. */
export function PageHero({
  eyebrow,
  tag,
  title,
  lede,
  actions,
  aside,
  back,
  className,
  children,
}: PageHeroProps) {
  return (
    <section className={cn("relative overflow-hidden", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-glow" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dot-ground opacity-40 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_20%,black,transparent_75%)]"
      />

      <div className="page-wrap relative flex flex-col items-center pt-10 pb-14 text-center sm:pt-14 sm:pb-20 lg:pt-16">
        {back && (
          <Link
            href={back.href}
            className="enter mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {back.label}
          </Link>
        )}

        {eyebrow && (
          <div className="enter">
            <PillBadge tag={tag ?? null}>{eyebrow}</PillBadge>
          </div>
        )}

        <h1 className="display-1 enter mt-6 max-w-5xl [animation-delay:60ms]">
          <Highlight text={title} />
        </h1>

        {lede && (
          <p className="lede enter mx-auto mt-6 max-w-2xl [animation-delay:120ms]">{lede}</p>
        )}

        {actions && (
          <div className="enter mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap [animation-delay:180ms] [&>a]:w-full sm:[&>a]:w-auto">
            {actions}
          </div>
        )}

        {aside && (
          <div className="enter mt-12 w-full max-w-3xl text-left [animation-delay:220ms]">{aside}</div>
        )}

        {children && <div className="w-full max-w-3xl">{children}</div>}
      </div>
    </section>
  );
}

/** Heading block at the top of a section. */
export function SectionHeading({
  eyebrow,
  title,
  lede,
  action,
  center = false,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  action?: React.ReactNode;
  center?: boolean;
  className?: string;
}) {
  if (center) {
    return (
      <div className={cn("mx-auto flex max-w-3xl flex-col items-center text-center", className)}>
        {eyebrow && <PillBadge tag={null}>{eyebrow}</PillBadge>}
        <h2 className="display-2 mt-5">
          <Highlight text={title} />
        </h2>
        {lede && <p className="lede mt-4 max-w-2xl">{lede}</p>}
        {action && <div className="mt-6">{action}</div>}
      </div>
    );
  }
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl space-y-4">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="display-2">
          <Highlight text={title} />
        </h2>
        {lede && <p className="lede">{lede}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
