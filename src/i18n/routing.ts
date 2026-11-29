import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "en",
  localePrefix: "always",
  alternateLinks: false, // The page metadata supplies a single set of canonical language URLs.
});
