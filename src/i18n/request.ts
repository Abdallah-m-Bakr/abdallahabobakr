import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

/* Locale routing only — all page strings live in src/lib/dunes-data.ts. */
export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as "ar" | "en")) {
    locale = routing.defaultLocale;
  }
  return { locale, messages: {} };
});
