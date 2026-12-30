import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Clock, ShieldCheck } from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { KNOWLEDGE_ARTICLES } from "@/mocks/public-content";
import { PageHero, PageShell } from "@/components/layout/PageShell";

export function generateStaticParams() {
  return KNOWLEDGE_ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = KNOWLEDGE_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  const related = KNOWLEDGE_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 2);

  return (
    <PageShell>
      <PageHero
        narrow
        back={{ href: "/learn", label: "Knowledge center" }}
        eyebrow={
          <>
            {article.category}
            <span className="text-[var(--line-strong)]">/</span>
            <span className="inline-flex items-center gap-1.5 normal-case tracking-normal text-[var(--muted)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {article.readingMinutes} min read · {article.publishedAt}
            </span>
          </>
        }
        title={<span className="block max-w-4xl">{article.title}</span>}
        lede={article.excerpt}
      >
        <div className="enter mt-8 flex items-center gap-3 [animation-delay:200ms]">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--primary-tint)] text-[var(--primary)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm">
            <span className="block text-[var(--muted)]">Reviewed by</span>
            <span className="font-semibold text-[var(--ink)]">{article.author}</span>
          </span>
        </div>
      </PageHero>

      <section className="section-y !pt-12 sm:!pt-16">
        <div className="page-wrap grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Table of contents */}
          <aside className="lg:sticky lg:top-28 lg:col-span-4">
            <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-6">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                In this article
              </p>
              <nav className="space-y-1 text-[15px]">
                {article.sections.map((sec, i) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="flex items-baseline gap-3 rounded-xl px-2 py-2 text-[var(--ink-2)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                  >
                    <span className="font-mono text-xs text-[var(--muted)]">{String(i + 1).padStart(2, "0")}</span>
                    {sec.heading}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Body */}
          <article className="space-y-12 lg:col-span-8">
            {article.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-28 space-y-4">
                <h2 className="display-3">{sec.heading}</h2>
                <p className="text-base leading-[1.8] text-[var(--ink-2)] sm:text-[1.0625rem]">{sec.body}</p>
              </section>
            ))}

            <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--primary-tint)] p-5 text-sm text-[var(--ink-2)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              <p>{APP_CONFIG.disclaimer.en}</p>
            </div>
          </article>
        </div>
      </section>

      {/* Related */}
      <section className="section-y border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="page-wrap space-y-10">
          <h2 className="display-2">Related articles</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/learn/${item.slug}`}
                className="lift group flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg)] p-6 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[var(--primary-tint)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
                    {item.category}
                  </span>
                  <ArrowUpRight
                    className="h-5 w-5 text-[var(--muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--ink)]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-heading text-2xl font-semibold leading-snug tracking-tight">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--muted)]">{item.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
