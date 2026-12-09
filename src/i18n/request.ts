import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { APP_CONFIG, type AppLocale } from "@/config/app";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get("NEXT_LOCALE")?.value;
  const locale: AppLocale =
    rawLocale === "en" || rawLocale === "bn" ? rawLocale : APP_CONFIG.defaultLocale;

  const messages = (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages,
  };
});
