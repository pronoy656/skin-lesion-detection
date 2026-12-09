import type { Metadata } from "next";
import { ViewTransition } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { AppProviders } from "@/components/providers/AppProviders";
import { APP_CONFIG, LOCALE_TRANSITION } from "@/config/app";
import "./globals.css";

export const metadata: Metadata = {
  title: `${APP_CONFIG.name} — Skin Lesion AI Health Companion`,
  description: APP_CONFIG.description,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400..700&family=Inter:wght@300..800&display=swap"
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)]"
        suppressHydrationWarning
      >
        {/* No key={locale}: a language switch updates text in place instead of
            remounting the app, which replayed every entrance animation and reset state. */}
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ViewTransition
            update={{ [LOCALE_TRANSITION]: "locale-fade", default: "none" }}
            default="none"
          >
            <AppProviders>{children}</AppProviders>
          </ViewTransition>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
