import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { FaVolumeHigh, FaWhatsapp } from "react-icons/fa6";
import { notFound } from "next/navigation";
import Runtime from "@/components/dunes/Runtime";
import { getProjects, site, siteUrl, strings, type Locale } from "@/lib/dunes-data";
import "./globals.css";

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: "#191713",
};

export function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  if (raw !== "ar" && raw !== "en") notFound();
  const locale = raw;
  const t = strings[locale];
  const title = `${t.brand} · ${locale === "ar" ? "مطوّر ويب متكامل" : "Full-Stack Web Developer"}`;

  const description =
    locale === "ar"
      ? "ملف أعمال عبدالله أبو بكر، مطوّر ويب متكامل متخصص في الواجهات من المنصورة، مصر. تطبيقات ويب سريعة بـNext.js وTypeScript وNestJS."
      : "Portfolio of Abdallah Abo Bakr, a full-stack web developer with a frontend focus from Mansoura, Egypt, building fast web applications with Next.js, TypeScript and NestJS.";

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s · ${t.brand}` },
    description,
    keywords: [
      t.brand, "Abdallah Abo Bakr", "عبدالله أبو بكر",
      "Full-stack developer", "Frontend developer", "مطور ويب",
      "Next.js developer", "NestJS", "TypeScript", "React", "Mansoura", "Egypt",
    ],
    authors: [{ name: locale === "ar" ? "عبدالله محمد أبو بكر" : "Abdallah Mohamed Abo Bakr" }],
    applicationName: t.brand,
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: { ar: `${siteUrl}/ar`, en: `${siteUrl}/en`, "x-default": siteUrl },
    },
    icons: { icon: "/profile/portrait-icon.ico", apple: "/apple-touch-icon.png" },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    openGraph: {
      type: "profile",
      url: `${siteUrl}/${locale}`,
      siteName: t.brand,
      title,
      description,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_EG"],
      images: [{ url: `${siteUrl}/${locale}/opengraph-image`, width: 1200, height: 630, alt: t.brand }],
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: `${siteUrl}/${locale}/opengraph-image`, alt: t.brand }] },
  };
}

const prePaint = `(function () {
  var root = document.documentElement;
  try {
    if (!localStorage.getItem("dunes-controls-intro-seen")) root.dataset.controlsIntro = "new";
    var prefs = JSON.parse(localStorage.getItem("portfolio-looks-v2") || "{}") || {};
    if (prefs.mode === "light" || prefs.mode === "dark") root.dataset.mode = prefs.mode;
    if (prefs.paused) root.dataset.motion = "off";
  } catch { root.dataset.controlsIntro = "new"; }
})();`;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (raw !== "ar" && raw !== "en") notFound();
  const locale = raw as Locale;
  const t = strings[locale];
  const projects = getProjects(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/${locale}`,
        url: `${siteUrl}/${locale}`,
        name: `${t.brand} · ${locale === "ar" ? "ملف الأعمال" : "Portfolio"}`,
        inLanguage: locale === "ar" ? "ar-EG" : "en",
        mainEntity: { "@id": `${siteUrl}/${locale}#person` },
      },
      {
        "@type": "Person",
        "@id": `${siteUrl}/${locale}#person`,
        name: locale === "ar" ? "عبدالله محمد أبو بكر" : "Abdallah Mohamed Abo Bakr",
        alternateName: t.brand,
        jobTitle: t.role.split(" · ")[0],
        description: t.lead,
        image: `${siteUrl}${site.portrait}`,
        url: `${siteUrl}/${locale}`,
        email: site.emailLabel,
        telephone: "+20 101 038 7272",
        address: { "@type": "PostalAddress", addressLocality: "Mansoura", addressCountry: "EG" },
        alumniOf: ["Al-Azhar University", "SEF Academy"],
        sameAs: [site.github, site.linkedin],
      },
    ],
  };

  const navLinks: [string, string][] = [
    ["#about", locale === "ar" ? t.aboutLink : "About"],
    ["#experience", locale === "ar" ? "الخبرة" : "Experience"],
    ["#skills", locale === "ar" ? "المهارات" : "Skills"],
    ["#work", locale === "ar" ? "الأعمال" : "Work"],
    ["#education", locale === "ar" ? "التعليم" : "Education"],
  ];

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-look="dune"
      data-mode="dark"
      data-layout="split"
      suppressHydrationWarning
    >
      <head>
        <link rel="preload" href="/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {locale === "ar" && <link rel="preload" href="/fonts/cairo-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
        <script dangerouslySetInnerHTML={{ __html: prePaint }} />
      </head>
      <body suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <canvas id="particles" aria-hidden="true" />
        <canvas id="pointer-field" aria-hidden="true" />
        <div className="shell" id="top">
          <div
            id="reading-rail"
            role="scrollbar"
            aria-orientation="vertical"
            aria-controls="portfolio-main"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
            tabIndex={0}
          >
            <div className="rail-track"><i className="rail-fill" /><i className="rail-thumb" /></div>
          </div>
          <header className="mast">
            <nav className="wrap nav" aria-label={t.nav}>
              <a className="identity" href="#top">
                <span className="code-sign" aria-hidden="true">&lt;/&gt;</span>
                <span data-t="brand">{t.brand}</span>
              </a>
              <div className="links">
                {navLinks.map(([href, label]) => (
                  <a key={href} href={href}>{label}</a>
                ))}
                <a className="nav-contact" href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={t.whatsapp} title={t.whatsapp}><FaWhatsapp aria-hidden="true" /><span>{t.contactLink}</span></a>
              </div>
              <div className="controls">
                <button type="button" className="tool" id="motion" aria-label={t.pause}><b aria-hidden="true" className="motion-symbol">Ⅱ</b><span className="motion-word">{t.pause}</span></button>
                <button type="button" className="tool" id="sound" aria-pressed="true" aria-label={t.soundLabel}>
                  <span className="sound-icon" aria-hidden="true" />
                  <span className="sound-word">{t.soundLabel}</span>
                </button>
                <button type="button" className="tool" id="mode" aria-label={t.setDay}>☀ {t.day}</button>
                <Link className="tool" id="lang" href={locale === "ar" ? "/en" : "/ar"} scroll={false} prefetch={false} hrefLang={locale === "ar" ? "en" : "ar"} lang={locale === "ar" ? "en" : "ar"}>{t.lang}</Link>
              </div>
            </nav>
            <p className="wrap" id="sound-feedback" role="status" />
          </header>
          <button type="button" id="sound-prompt" hidden>
            <FaVolumeHigh aria-hidden="true" />
            <span>{t.soundPrompt}</span>
          </button>
          <p className="wrap controls-intro" id="controls-intro">{t.controlsIntro}</p>
          <main className="wrap" id="portfolio-main">{children}</main>
          <a className="whatsapp-float" href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={t.whatsapp} title={t.whatsapp}>
            <FaWhatsapp aria-hidden="true" />
          </a>
        </div>

        <dialog id="city-map" aria-labelledby="city-map-title">
          <header className="city-map-head">
            <div>
              <h2 id="city-map-title">{locale === "ar" ? "من هنا بدأت" : "My starting point"}</h2>
              <p>{locale === "ar" ? "المنصورة، مصر" : "Mansoura, Egypt"}</p>
            </div>
            <button type="button" id="close-map" className="tool" autoFocus>
              {t.cityClose}
            </button>
          </header>
          <div className="city-atlas city-atlas-live">
            <iframe
              data-src={site.osmEmbed}
              referrerPolicy="no-referrer"
              title={locale === "ar" ? "خريطة المنصورة — OpenStreetMap" : "Mansoura map — OpenStreetMap"}
              loading="lazy"
            />
          </div>
          <p id="map-caption">{t.mapCaption}</p>
          <p className="map-credit">
            {t.mapCredit} ·{" "}
            <a href={site.osmCopyright} target="_blank" rel="noopener noreferrer">
              {locale === "ar" ? "حقوق الخريطة" : "Map usage terms"}
            </a>
          </p>
          <a className="tool map-fallback" href={site.osmFull} target="_blank" rel="noopener noreferrer">
            {t.mapFullLink}
          </a>
        </dialog>

        <dialog id="projectDialog" aria-labelledby="caseTitle">
          <div className="case-bar">
            <div><small id="caseCategory" /><h2 id="caseTitle" /></div>
            <button type="button" id="caseClose" aria-label={t.closeProject}>×</button>
          </div>
          <div id="caseArea">
            <figure className="shot">
              {/* The gallery assigns the selected, pre-optimized screenshot on demand. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img id="caseShot" width={800} height={450} alt="" />
              <figcaption id="caseCaption" />
            </figure>
            <div id="shotControls" className="shot-controls" aria-label={locale === "ar" ? "شاشات المشروع" : "Project screens"} />
            <p className="case-summary" />
            <div className="case-block"><h3>{t.workflowLabel}</h3><ol className="case-workflow" /></div>
            <div className="case-block"><h3>{t.roleLabel}</h3><p className="case-role" /></div>
            <ul className="case-features" />
            <div className="chips" dir="ltr" />
            <p className="privacy" hidden>{t.privateNotice}</p>
            <div className="case-actions" hidden />
          </div>
        </dialog>
        <span className="sr" role="status" id="status" />

        <Runtime locale={locale} projects={projects} />
      </body>
    </html>
  );
}
