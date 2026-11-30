/* Dunes page — DOM mirrors the approved reference (portfolio-looks.html)
   section by section. Only content changes allowed by the owner: the About
   journey is Exam Gateway, project media are real screenshots, links verified. */
import { strings, story, skills, site, type Locale } from "@/lib/dunes-data";
import { FaWhatsapp } from "react-icons/fa6";

const sr = "sr";

export function Hero({ locale }: { locale: Locale }) {
  const t = strings[locale];
  return (
    <section className="hero">
      <div className="intro">
        <div className="eyebrow" data-t="role">{t.role}</div>
        <h1><span data-t="title1">{t.title1}</span>{" "}<em data-t="title2">{t.title2}</em></h1>
        <p className="lead" data-t="lead">{t.lead}</p>
        <button type="button" className="hero-location" id="city-open" aria-haspopup="dialog" aria-controls="city-map">
          <i className="location-symbol" aria-hidden="true" />
          <span>{locale === "ar" ? "المنصورة، مصر" : "Mansoura, Egypt"}</span>
          <span className="map-link">{t.mapLink}</span>
        </button>
        <div className="ctas">
          <a className="primary whatsapp-primary" href={site.whatsapp} target="_blank" rel="noopener noreferrer"><FaWhatsapp aria-hidden="true" />{t.whatsapp}</a>
          <a href="#work" id="explore" className="secondary" data-t="explore">{t.explore}</a>
          <a id="cv" className="secondary" download={t.cvFile} href={site.cv}>
            <span aria-hidden="true">⤓</span><span data-t="cv">{t.cv}</span>
          </a>
        </div>
      </div>
      <div className="feature-scene portrait-scene" id="feature">
        <div className="depth-mount">
          <figure id="city-print" className="city-print" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img width={820} height={547} data-src={site.nilePhoto} alt={locale === "ar" ? "ضفاف نهر النيل في المنصورة" : "The banks of the Nile in Mansoura"} decoding="async" />
            <figcaption>
              <strong>{t.photoCaption}</strong>
              <span>{locale === "ar" ? "نهر النيل" : "The Nile"}</span>
            </figcaption>
          </figure>
          <button id="portraitHandle" className="depth-portrait" type="button" aria-expanded="false" aria-controls="city-print" aria-describedby="portraitHelp">
            <span className="portrait-backing" aria-hidden="true" />
            <span className="portrait-mat">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img id="portrait" width={1066} height={1600} fetchPriority="high" draggable={false} alt={t.brand} src={site.portrait}
                srcSet={`/profile/portrait-240.webp 240w, /profile/portrait-480.webp 480w, ${site.portrait} 839w`}
                sizes="(max-width: 680px) 170px, 265px" />
            </span>
            <span className="portrait-plaque" aria-hidden="true"><b>AB</b><i>&lt;/&gt;</i></span>
          </button>
        </div>
        <button type="button" id="portrait-reveal" className="print-toggle" aria-expanded="false" aria-controls="city-print">
          <span className="print-toggle-mark" aria-hidden="true" />
          <span id="print-action" />
        </button>
        <span className={sr} id="portraitHelp">
          {locale === "ar"
            ? "اضغط عشان تشوف صورة النيل في المنصورة. تقدر تميل الصورة بالأسهم."
            : "Press to reveal the Nile at Mansoura. Use the arrow keys to tilt the portrait."}
        </span>
      </div>
    </section>
  );
}

const stationGlyphs = ["draft", "edit", "test", "grading", "reports"] as const;

export function About({ locale }: { locale: Locale }) {
  const t = strings[locale];
  return (
    <section id="about" className="resume-section" aria-labelledby="aboutTitle">
      <div className="about-copy">
        <h2 id="aboutTitle">{t.aboutLink}</h2>
        <p>{t.aboutCopy}</p>
        <p>{t.aboutCopy2}</p>
        <p>{t.aboutCopy3}</p>
        <p className="about-security-note">{t.securityNote}</p>
      </div>
      <div className="order-model">
        <div className="order-map-head"><h3>{t.journeyHead}</h3><small>{t.journeyNote}</small></div>
        <div className="route-stations" role="group" aria-labelledby="aboutTitle">
          <div className="route-track" aria-hidden="true"><i /></div>
          {t.stations.map((label, i) => (
            <button type="button" key={label} data-stop={i} aria-controls="route-detail" aria-pressed={i === 0}>
              <i className={`station-sign ${stationGlyphs[i]}`} aria-hidden="true"><b /></i>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="route-lower">
          <div id="route-detail" aria-live="polite" aria-atomic="true">
            <strong id="route-title" />
            <p id="route-copy" />
            <code id="route-trace" dir="ltr" />
          </div>
          <div className="route-mini">
            <div className="model-space">
              <div className="model-stack">
                <div className="model-layer layer-db"><b>{t.layerDb}</b><code>AT-1042</code></div>
                <div className="model-layer layer-api"><b>{t.layerApi}</b><code>API</code></div>
                <div className="model-layer layer-ui"><b>{t.layerUi}</b><span>{t.layerUiHint}</span></div>
              </div>
            </div>
            <div className="model-input">
              <label htmlFor="layerDepth">{t.separate}</label>
              <input type="range" min={0} max={100} defaultValue={45} id="layerDepth" dir="ltr" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChapterArt({ kind }: { kind: string }) {
  switch (kind) {
    case "chapter-paper":
      return (<div className="chapter-art art-paper" dir="ltr" aria-hidden="true"><div className="sk-browser"><i /><b /><b /><b /></div><span className="sk-code">&lt;/&gt;</span></div>);
    case "chapter-branches":
      return (<div className="chapter-art art-branches" dir="ltr" aria-hidden="true"><div className="sk-branch"><i /><i /><i /><b /></div><div className="sk-commit">git merge</div></div>);
    case "chapter-product":
      return (<div className="chapter-art art-product" dir="ltr" aria-hidden="true"><div className="sk-panel"><i /><b /><b /><b /></div><div className="sk-panel"><i /><b /><b /><b /></div></div>);
    case "chapter-bilingual":
      return (<div className="chapter-art art-bilingual" dir="ltr" aria-hidden="true"><div className="sk-page">EN<i /><i /><i /></div><div className="sk-page" dir="rtl">ع<i /><i /><i /></div></div>);
    default:
      return (<div className="chapter-art art-stack" dir="ltr" aria-hidden="true"><div className="sk-stack"><i>DB</i><i>API</i><i>UI</i></div></div>);
  }
}

export function Experience({ locale }: { locale: Locale }) {
  const t = strings[locale];
  const chapters = story[locale];
  return (
    <section className="story-section" id="experience" aria-labelledby="experienceTitle">
      <div className="story-track">
        <div className="story-sticky">
          <div className="story-side">
            <h2 id="experienceTitle">{t.storyTitle}</h2>
            <p className="story-intro">{t.storyIntro}{" "}
              <button type="button" id="sound-unlock" className="sound-unlock" hidden>{t.soundUnlock}</button>
              <span id="sound-feedback" role="status" />
            </p>
            <div className="story-index">
              {t.chapters.map((label, i) => (
                <button type="button" key={label} data-chapter={i} aria-controls={`chapter-${i + 1}`}>{label}</button>
              ))}
            </div>
          </div>
          <div className="story-stage">
            {chapters.map((chapter, i) => (
              <article key={chapter.title} id={`chapter-${i + 1}`} className={`chapter ${chapter.kind}`} aria-labelledby={`chapter-title-${i + 1}`}>
                <div className="chapter-meta"><span>{chapter.date}</span><bdi>{chapter.company}</bdi></div>
                <div className="chapter-main">
                  <div>
                    <h3 id={`chapter-title-${i + 1}`}>{chapter.title}</h3>
                    <p>{chapter.body}</p>
                  </div>
                  <ChapterArt kind={chapter.kind} />
                </div>
                <div className="chapter-foot"><span>{chapter.role}</span></div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Skills({ locale }: { locale: Locale }) {
  const t = strings[locale];
  const groups = skills[locale];
  return (
    <section id="skills" className="resume-section" aria-labelledby="skillsTitle">
      <div className="scene-heading">
        <h2 id="skillsTitle">{t.skillsTitle}</h2>
        <p className="scene-voice">{t.skillsVoice}</p>
      </div>
      <div className="resume-body">
        <div className="skill-picker" role="group" aria-labelledby="skillsTitle">
          {groups.map((group, i) => (
            <button type="button" key={group.title} aria-controls="skill-stage" data-skill={i} aria-pressed={i === 0}>{t.skillTabs[i]}</button>
          ))}
        </div>
        <div id="skill-stage" className="object-stage skill-stage" tabIndex={0} role="group" aria-labelledby="skillsTitle" aria-describedby="skills-help">
          <div className="skill-grid">
            {groups.map((group) => (
              <div className="skill-group" key={group.title}>
                <h3>{group.title}</h3>
                <ul className="skill-tags">
                  {group.items.map((item) => (
                    <li key={item}><bdi>{item}</bdi></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="obj-hint" id="skills-help" data-object-ui>
          <span>{locale === "ar" ? "اختار فئة من فوق، أو اسحب الكروت" : "Choose a category above or swipe the cards"}</span>
        </p>
        <div className="object-controls" data-object-ui>
          <button id="skill-prev" type="button" className="object-step"><span aria-hidden="true" className="obj-chevron prev" /><span>{locale === "ar" ? "السابق" : "Previous"}</span></button>
          <output dir="ltr" id="skill-status" aria-live="polite" aria-atomic="true" />
          <button id="skill-next" type="button" className="object-step"><span>{locale === "ar" ? "التالي" : "Next"}</span><span aria-hidden="true" className="obj-chevron" /></button>
        </div>
      </div>
    </section>
  );
}

export function Work({ locale, projects }: { locale: Locale; projects: ReturnType<typeof import("@/lib/dunes-data").getProjects> }) {
  const t = strings[locale];
  return (
    <section className="work" id="work" aria-labelledby="workTitle">
      <div className="sectionhead">
        <div><h2 id="workTitle" data-t="workTitle">{t.workTitle}</h2><p data-t="workNote">{t.workNote}</p></div>
        <button id="replay" className="replay" type="button"><b aria-hidden="true">↻</b><span data-t="replay">{t.replay}</span></button>
      </div>
      <div id="cards" className="cards">
        {projects.map((project) => (
          <article className="card-wrap" key={project.id}>
            <div className="card-flight">
              <h3 className="project-heading" aria-label={project.name}>
                <button type="button" className="project" data-project={project.id} aria-haspopup="dialog" aria-label={`${t.openProject} ${project.name}`} aria-describedby={`project-kind-${project.id}`}>
                  {project.cover ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img className="work-cover" src={project.cover} alt={project.shots.find(shot => shot.src === project.cover)?.caption ?? project.name} width={800} height={450} loading="lazy" decoding="async" />
                  ) : null}
                  <span className="card-flag" id={`project-kind-${project.id}`}>{project.client ? t.labels.privateBadge : project.team ? t.labels.teamBadge : t.labels.personalBadge}</span>
                  <span className="card-foot">
                    <span><small>{project.category}</small><strong>{project.name}</strong></span>
                    <span className="peek" aria-hidden="true">+</span>
                  </span>
                </button>
              </h3>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Education({ locale }: { locale: Locale }) {
  const t = strings[locale];
  const items = t.education;
  return (
    <section id="education" className="resume-section" aria-labelledby="educationTitle">
      <div className="scene-heading">
        <h2 id="educationTitle">{t.educationTitle}</h2>
        <p className="scene-voice">{t.educationVoice}</p>
      </div>
      <div className="resume-body">
        <div id="folio-stage" className="object-stage folio-stage" tabIndex={0} role="group" aria-labelledby="educationTitle" aria-describedby="folio-help">
          <div className="folio-paper">
            {/* Real two-sided hinged leaves: leaf 0 is the cover, leaves 1..n
                are the credentials. Each leaf has a visible back face. */}
            <div className="folio-leaf" data-leaf="0">
              <div className="leaf-face leaf-front">
                <div className="folio-cover" data-object-ui>
                  <div className="cover-emboss" aria-hidden="true"><i /><i /><i /></div>
                  <h3><span>{t.folioCoverTitle}</span></h3>
                  <p><span>{t.brand}</span></p>
                </div>
              </div>
              <div className="leaf-face leaf-back" aria-hidden="true">
                <div className="folio-endpaper">
                  <div className="cover-emboss"><i /><i /><i /></div>
                </div>
              </div>
            </div>
            {items.map((item, i) => (
              <div className="folio-leaf" key={item.title} data-leaf={i + 1}>
                <div className="leaf-face leaf-front">
                  <article className="credential">
                    <div className="job-head"><h3>{item.title}</h3><span className="job-date">{item.date}</span></div>
                    <p>{item.body}</p>
                    {item.tags && (
                      <ul className="skill-tags">
                        {item.tags.map((tag) => <li key={tag}><bdi>{tag}</bdi></li>)}
                      </ul>
                    )}
                  </article>
                </div>
                <div className="leaf-face leaf-back" aria-hidden="true">
                  <div className="leaf-back-blank"><i /><i /><i /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="obj-hint" id="folio-help" data-object-ui>
          <span>{locale === "ar" ? "اسحب ركن الصفحة لتقليبها" : "Drag a page corner to turn it"}</span>
        </p>
        <div className="object-controls" data-object-ui>
          <button id="folio-prev" type="button" className="object-step"><span aria-hidden="true" className="obj-chevron prev" /><span>{locale === "ar" ? "السابق" : "Previous"}</span></button>
          <output id="folio-status" dir="auto" aria-live="polite" aria-atomic="true" />
          <button id="folio-next" type="button" className="object-step"><span>{locale === "ar" ? "التالي" : "Next"}</span><span aria-hidden="true" className="obj-chevron" /></button>
        </div>
      </div>
    </section>
  );
}

export function Languages({ locale }: { locale: Locale }) {
  const t = strings[locale];
  const items = t.languages;
  return (
    <section id="languages" className="resume-section" aria-labelledby="languagesTitle">
      <div className="scene-heading">
        <h2 id="languagesTitle">{t.languagesTitle}</h2>
        <p className="scene-voice">{t.languagesVoice}</p>
      </div>
      <div className="resume-body">
        <div className="lang-instrument">
          <div id="drum-stage" className="object-stage drum-stage" data-object-ui tabIndex={0} role="group" aria-labelledby="languagesTitle" aria-describedby="drum-help">
            <div className="drum-bearing" aria-hidden="true" />
            <div className="drum-rotor">
              {[0, 1, 2, 3, 4, 5].map((face) => (
                <div className="drum-face" key={face} style={{ "--face": face } as React.CSSProperties} aria-hidden="true">
                  {face === 0 && <span lang="ar">العربية</span>}
                  {face === 1 && <span lang="en">English</span>}
                  {face > 1 && <i />}
                </div>
              ))}
            </div>
          </div>
          <dl className="spoken-languages">
            {items.map((item, i) => (
              <div key={item.name}>
                <dt>{item.name}<button type="button" className="drum-choice" data-language-index={i} aria-label={item.name} /></dt>
                <dd>{item.level}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="obj-hint" id="drum-help" data-object-ui>
          <span>{locale === "ar" ? "اسحب القرص أو اختَر لغة" : "Drag the dial or choose a language"}</span>
        </p>
      </div>
    </section>
  );
}

export function Contact({ locale }: { locale: Locale }) {
  const t = strings[locale];
  return (
    <section className="contact" id="contact" aria-labelledby="contactTitle">
      <div>
        <h2 id="contactTitle" data-t="contactLink">{t.contactLink}</h2>
        <p data-t="contactNote">{t.contactNote}</p>
        <a className="social" href={site.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a className="social" href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>
      <figure className="lanyard-display" id="lanyardDisplay">
        <div className="lanyard-anchor" aria-hidden="true" />
        <div className="lanyard-rig">
          <span className="lanyard-cord" aria-hidden="true" /><span className="lanyard-clasp" aria-hidden="true" />
          <button className="lanyard-handle" id="lanyardHandle" type="button" aria-describedby="lanyardHelp" aria-pressed="false">
            <span className="lanyard-twist">
              <span className="id-face id-front">
                <span className="id-slot" aria-hidden="true" />
                <span className="id-front-top">
                  <span className="id-monogram" aria-hidden="true">AB</span>
                  <span className="id-crop">
                    {/* Small local export for the badge's fixed crop. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img id="badgePortrait" width={240} height={360} loading="lazy" alt="" draggable={false} src="/profile/portrait-240.webp" />
                  </span>
                </span>
                <span className="id-name">{t.brand}</span>
                <span className="id-role">{locale === "ar" ? "مطوّر ويب متكامل" : "Full-stack web developer"}</span>
                <span className="id-rule" aria-hidden="true" />
              </span>
              <span className="id-face id-back" aria-hidden="true">
                <span className="id-slot" aria-hidden="true" /><span className="id-symbol" aria-hidden="true">&lt;/&gt;</span>
                <span className="id-back-title">{locale === "ar" ? "أعمالي على GitHub" : "My work on GitHub"}</span>
                <bdi className="id-handle">{site.githubHandle}</bdi>
              </span>
            </span>
          </button>
        </div>
        <figcaption id="lanyardHelp" className="visual-instruction">
          {locale === "ar" ? "شدّ الكارت وسيبه، أو اضغط عليه عشان تقلبه." : "Drag the badge and release, or tap to flip it."}
        </figcaption>
      </figure>
      <div className="ctas">
        <a className="contact-link" target="_blank" rel="noopener noreferrer" id="whatsapp" href={site.whatsapp}>
          <strong data-t="whatsapp">{t.whatsapp}</strong><bdi dir="ltr">{site.whatsappLabel}</bdi>
        </a>
        <a className="contact-link" id="email" href={site.email}>
          <strong data-t="email">{t.email}</strong><bdi dir="ltr">{site.emailLabel}</bdi>
        </a>
      </div>
    </section>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const t = strings[locale];
  return (
    <footer className="footer">
      <span data-t="prototype">{t.prototype}</span>
      <details className="photo-credits">
        <summary>{locale === "ar" ? "حقوق الصور" : "Photo credits"}</summary>
        <p><a href={site.nilePhotoSource} target="_blank" rel="noopener noreferrer">{t.photoCredit}</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">{locale === "ar" ? "شروط الترخيص" : "License terms"}</a></p>
      </details>
      <a href="#top" data-t="choose">{t.choose}</a>
    </footer>
  );
}
