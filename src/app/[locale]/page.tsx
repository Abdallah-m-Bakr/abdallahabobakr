import {
  About,
  Contact,
  Education,
  Experience,
  Footer,
  Hero,
  Languages,
  Skills,
  Work,
} from "@/components/dunes/Page";
import { getProjects, type Locale } from "@/lib/dunes-data";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  const projects = getProjects(locale);

  return (
    <>
      <Hero locale={locale} />
      <About locale={locale} />
      <Experience locale={locale} />
      <Skills locale={locale} />
      <Work locale={locale} projects={projects} />
      <Education locale={locale} />
      <Languages locale={locale} />
      <Contact locale={locale} />
      <Footer locale={locale} />
    </>
  );
}
