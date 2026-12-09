"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AlertTriangle, CheckCircle2, HelpCircle, Mail, Send, Stethoscope } from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { PageHero, PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";

export default function ContactPage() {
  const tPages = useTranslations("pages");
  const tFooter = useTranslations("footer");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [sent, setSent] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
  };

  const channels = [
    {
      icon: Mail,
      title: "Email support",
      body: APP_CONFIG.supportEmail,
      href: `mailto:${APP_CONFIG.supportEmail}`,
    },
    {
      icon: Stethoscope,
      title: "Clinician partnerships",
      body: "Join the verified dermatologist network",
      href: "/for-dermatologists",
    },
    {
      icon: HelpCircle,
      title: "Common questions",
      body: "Safety, privacy, and results explained",
      href: "/faq",
    },
  ];

  return (
    <PageShell>
      <PageHero
        eyebrow={tFooter("contact")}
        title={tPages("contactTitle")}
        lede={
          <>
            Reach us directly at{" "}
            <span className="font-semibold text-[var(--ink)]">{APP_CONFIG.supportEmail}</span> or send a
            message below.
          </>
        }
      />

      <section className="section-y !pt-12 sm:!pt-16">
        <div className="page-wrap grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Channels */}
          <div className="space-y-3 lg:col-span-5">
            {channels.map((c) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.title}
                  href={c.href}
                  className="lift flex items-center gap-4 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-5"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-tint)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading text-lg font-semibold tracking-tight">{c.title}</span>
                    <span className="block truncate text-sm text-[var(--muted)]">{c.body}</span>
                  </span>
                </Link>
              );
            })}
            <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[#DC2626]/25 bg-[#DC2626]/[0.06] p-5 text-sm leading-relaxed text-[#991B1B] dark:text-[#FCA5A5]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Do not send urgent medical emergencies through this form.
            </div>
          </div>

          {/* Form */}
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:col-span-7">
            {sent ? (
              <div className="space-y-4 py-10 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#16A34A]/10 text-[#16A34A]">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </span>
                <h2 className="display-3">Message received</h2>
                <p className="text-[var(--muted)]">
                  Thank you, {name}. Our team will follow up at {email}.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSent(false);
                    setMessage("");
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <h2 className="display-3">Send a message</h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="contact-name" className="block text-sm font-semibold">
                      Full name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="field"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="contact-email" className="block text-sm font-semibold">
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="field"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact-msg" className="block text-sm font-semibold">
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={6}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="field resize-y"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send message
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
