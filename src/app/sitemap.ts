import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/dunes-data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteUrl}/ar`,
      changeFrequency: "monthly",
      priority: 1,
      alternates: { languages: { ar: `${siteUrl}/ar`, en: `${siteUrl}/en`, "x-default": siteUrl } },
    },
    {
      url: `${siteUrl}/en`,
      changeFrequency: "monthly",
      priority: 1,
      alternates: { languages: { ar: `${siteUrl}/ar`, en: `${siteUrl}/en`, "x-default": siteUrl } },
    },
  ];
}
