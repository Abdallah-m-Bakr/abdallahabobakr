export type Locale = "ar" | "en";

/* Strings, tokens and interaction data for the Dunes port.
   Feature/role/workflow claims are verified against the actual repositories:
   exam-gateway (local), atyb-ui/atyb-api (local), and the public projects'
   live deployments audited as an anonymous visitor on 2026-11-28. */

export const look = {
  id: "dune",
  layout: "split",
  radius: 12,
  dark: ["#191713", "#24201a", "#f3b674", "#b47d55"],
  light: ["#f6f1e8", "#fbf7f0", "#824216", "#ac7554"],
} as const;

interface Strings {
  brand: string;
  workTitle: string;
  contactLink: string;
  aboutLink: string;
  role: string;
  title1: string;
  title2: string;
  lead: string;
  explore: string;
  cv: string;
  cvFile: string;
  workNote: string;
  replay: string;
  openProject: string;
  aboutCopy: string;
  aboutCopy2: string;
  aboutCopy3: string;
  contactNote: string;
  whatsapp: string;
  email: string;
  prototype: string;
  choose: string;
  day: string;
  night: string;
  setDay: string;
  setNight: string;
  pause: string;
  play: string;
  lang: string;
  soundLabel: string;
  controlsIntro: string;
  controlsGuide: string;
  soundUnavailable: string;
  soundBlocked: string;
  systemMotion: string;
  soundOnTitle: string;
  soundOffTitle: string;
  nav: string;
  quiet: string;
  storyTitle: string;
  storyIntro: string;
  skillsTitle: string;
  skillsVoice: string;
  educationTitle: string;
  educationVoice: string;
  languagesTitle: string;
  languagesVoice: string;
  journeyHead: string;
  journeyNote: string;
  securityNote: string;
  stations: string[];
  stops: { title: string; body: string; trace: string }[];
  layerDb: string;
  layerApi: string;
  layerUi: string;
  layerUiHint: string;
  separate: string;
  chapters: string[];
  skillTabs: string[];
  labels: { live: string; repo: string; team: string; privateBadge: string; teamBadge: string; personalBadge: string };
  privateNotice: string;
  shotKicker: string;
  closeProject: string;
  cityClose: string;
  mapLink: string;
  mapFullLink: string;
  mapCaption: string;
  mapCredit: string;
  photoCaption: string;
  photoCredit: string;
  printReveal: string;
  printBack: string;
  workflowLabel: string;
  roleLabel: string;
  prev: string;
  next: string;
  folioCoverTitle: string;
  languages: { name: string; level: string }[];
  education: { title: string; date: string; body: string; tags?: string[] }[];
}

const ar: Strings = {
  brand: "عبدالله أبو بكر",
  workTitle: "مشاريع مختارة",
  contactLink: "تواصل معي",
  aboutLink: "عنّي",
  role: "مطوّر ويب متكامل · متخصّص في الواجهات",
  title1: "عبدالله",
  title2: "أبو بكر",
  lead: "أنا عبدالله من المنصورة. بدأت بتعلّم الواجهات، والنهارده في Vlora ضمن TAR Group ببني الشاشة وبكتب كمان الكود اللي بيشغّلها على الخادم.",
  explore: "استكشف الأعمال",
  cv: "تنزيل السيرة الذاتية",
  cvFile: "Abdallah_Abo_Bakr_CV.pdf",
  workNote: "من منصات خاصة لعملاء، لمشاريع فريق وشخصية. افتح أي مشروع لجولة بشاشاته الحقيقية.",
  replay: "إعادة حركة البطاقات",
  openProject: "افتح مشروع",
  aboutCopy: "لو هشرح شغلي لحد من إخواتي، هبدأ بسؤال واحد: المدرّس ضغط زر التوليد وكتب الموضوع والمستوى، والخادم استقبل الطلب وبعت طلب لمزود ذكاء اصطناعي خارجي بمفتاح مشفّر خاص بالمدرّس، ورجّع مسودة سؤال جاهزة للمراجعة.",
  aboutCopy2: "المسودة مش بتتنشر لوحدها. المدرّس بيقراها، بيحرّر الصياغة، ويمكن يرفضها؛ والسؤال ما يدخلش بنك الأسئلة إلا بعد اعتماده. الطالب بيبدأ الامتحان بكود بدء، والمنصة بتسجّل حسب إعدادات كل امتحان: تبديل التبويبات، خروج الشاشة الكاملة، النسخ واللصق — تحذيرات ومخالفات بعدّادات لكل نوع. ده ردع وتوثيق وتتبّع، مش ضمان إن حد مش ه يحاول.",
  aboutCopy3: "في الإجابات المقالية، المزود الخارجي يقترح درجة وملاحظات، والمدرّس يراجعها ويعدّلها قبل الاعتماد. النتيجة بتوصل الطالب فورًا أو بعد اعتماد المدرّس حسب إعداد كل امتحان، وكل درجة شايلة مصدرها: آلي، معدّل بشرًا، أو يدوي. أمن الامتحان والذكاء الاصطناعي المساعد — الاتنين مع بعض هما اللي بيفرقوا المنتج.",
  contactNote: "عندك مشروع أو فرصة تعاون؟ تقدر تكلّمني مباشرة.",
  whatsapp: "راسلني على واتساب",
  email: "أرسل لي إيميل",
  prototype: "عبدالله أبو بكر · ملف الأعمال",
  choose: "العودة للأعلى",
  day: "فاتح",
  night: "داكن",
  setDay: "تفعيل الوضع الفاتح",
  setNight: "تفعيل الوضع الداكن",
  pause: "إيقاف الحركة",
  play: "تشغيل الحركة",
  lang: "English",
  soundLabel: "الصوت",
  controlsIntro: "الصوت والحركة شغّالين تلقائيًا. الصوت بيبدأ بعد أول ضغطة. للكتم اضغط على السماعة فوق، ولإيقاف الحركة اضغط على Ⅱ.",
  controlsGuide: "تقدر تغيّر إعداد الصوت من زر السماعة وتتحكّم في الحركة من الزر اللي جنبه فوق.",
  soundBlocked: "المتصفح موقف الصوت. اضغط في الصفحة عشان تحاول تاني.",
  soundUnavailable: "المتصفح لا يدعم الصوت",
  systemMotion: "تقليل الحركة مفعّل من الجهاز",
  soundOnTitle: "تشغيل الصوت",
  soundOffTitle: "كتم الصوت",
  nav: "التنقل الرئيسي",
  quiet: "الحركة متوقفة. تقدر تشغّلها من أعلى الصفحة.",
  storyTitle: "حكايتي مع البرمجة",
  storyIntro: "انزل مع الحكاية أو اختار محطة.",
  skillsTitle: "المهارات والأدوات",
  skillsVoice: "لما بقيت أمسك المهمة من أول الشاشة لحد قاعدة البيانات، اتغيّرت الأدوات اللي بفتحها كل يوم.",
  educationTitle: "التعليم والشهادات",
  educationVoice: "قبل أول تاسك مع فريق، كنت بتعلّم إزاي أبني بإيدي. دي المحطات اللي بدأت منها.",
  languagesTitle: "اللغات",
  languagesVoice: "في مشروع مكتب المحاماة بالكويت، اشتغلت على نفس الواجهة بالعربي والإنجليزي.",
  journeyHead: "رحلة سؤال واحد داخل منصة الامتحانات",
  journeyNote: "منصة خاصة لعميل",
  securityNote: "أمن الامتحان ردع وتوثيق وتتبّع — المتصفح لوحده ما يضمنش إن طالب ما يحاولش؛ لكن كل محاولة بتتسجل وتتعدّ.",
  stations: ["المدرّس يكتب فكرة سؤال", "الخادم يستدعي مزود ذكاء اصطناعي", "مراجعة وتحرير واعتماد", "حلّ الطالب وسجل الأحداث", "تصحيح بمساعدة الذكاء الاصطناعي"],
  stops: [
    { title: "المدرّس يكتب فكرة سؤال واحد", body: "من شاشة المعالج بيختبر السلّم الدراسي والمادة والموضوع، ويكتب وصف المطلوب — وضغط واحدة بتفتح مهمة توليد على الخادم.", trace: "teacher  →  POST /api/exam-generation" },
    { title: "الخادم يستدعي مزود ذكاء اصطناعي خارجي", body: "الباك اند يستدعي المزود الخارجي الذي اختاره المدرّس (OpenAI أو Anthropic أو Gemini) بمفتاح مشفّر خاص بالمدرّس، ويستلم مسودة سؤال كنص منظّم.", trace: "backend  →  provider api  →  draft" },
    { title: "مراجعة وتحرير واعتماد", body: "المسودة بتظهر للمدرّس للمراجعة: يعدّل الصياغة أو يرفضها أو يعتمدها. السؤال ما يدخلش بنك الأسئلة إلا معتمدًا، ومنه يتجمّع الامتحان.", trace: "draft  →  reviewed  →  bank ✓" },
    { title: "حلّ الطالب وسجل الأحداث", body: "الامتحان بيبدأ بكود بدء. المنصة بتراقب حسب إعدادات كل امتحان: تبديل التبويب، خروج الشاشة الكاملة، النسخ واللصق، أدوات المطور — وتسجّل تحذيرات ومخالفات بعدّادات وقلب سلوك لكل محاولة.", trace: "attempt  →  events  →  warnings" },
    { title: "تصحيح بمساعدة الذكاء الاصطناعي", body: "للإجابة المقالية، المزود الخارجي يقترح درجة وملاحظات، والمدرّس يراجعها ويعدّلها. النتيجة فورية أو بعد اعتماده حسب إعداد الامتحان، ومصدر كل درجة موثق.", trace: "essay  →  ai score  →  teacher ✓" }
  ],
  layerDb: "سجل المحاولة",
  layerApi: "الخادم",
  layerUi: "واجهة المدرّس",
  layerUiHint: "مسودة سؤال",
  separate: "افصل طبقات المنصة",
  chapters: ["البداية", "شغل الفريق", "أول الشغل في Vlora", "تجربة الكويت", "شغلي دلوقتي"],
  skillTabs: ["الواجهات", "الباك إند", "الأدوات", "مهارات شخصية"],
  labels: { live: "زيارة المشروع", repo: "عرض الكود", team: "كود الفريق", privateBadge: "خاص", teamBadge: "مشروع فريق", personalBadge: "مشروع شخصي" },
  privateNotice: "طُوّر هذا النظام لعميل خاص. حفاظًا على خصوصيته، الكود ونسخة التشغيل خاصّان. الشاشات هنا من نسخة التشغيل ببيانات تجريبية.",
  shotKicker: "شاشة من المشروع · ",
  closeProject: "إغلاق المشروع",
  cityClose: "اقفل الخريطة",
  mapLink: "افتح الخريطة",
  mapFullLink: "افتح الخريطة الكاملة على OpenStreetMap",
  mapCaption: "خريطة المنصورة وفرع دمياط من النيل — إحداثيات المدينة 31.03757° ش، 31.38649° ق",
  mapCredit: "© مساهمو OpenStreetMap",
  photoCaption: "المنصورة",
  photoCredit: "نهر النيل عند المنصورة · تصوير Muhammad Abul-Futooh · رخصة CC BY-SA 4.0 · ويكيميديا كومنز",
  printReveal: "اكشف صورة النيل",
  printBack: "رجّع الصورة",
  workflowLabel: "سير العمل",
  roleLabel: "دوري",
  prev: "السابق",
  next: "التالي",
  folioCoverTitle: "ملفّي الدراسي",
  languages: [
    { name: "العربية", level: "اللغة الأم" },
    { name: "الإنجليزية", level: "مستوى محادثة" }
  ],
  education: [
    { title: "بكالوريوس، قيد الدراسة", date: "أكتوبر ٢٠٢٢ – حتى الآن", body: "جامعة الأزهر، المنصورة" },
    { title: "دبلومة تطوير الواجهات الأمامية", date: "يناير ٢٠٢٤", body: "SEF Academy", tags: ["97.84%", "HTML", "CSS", "JavaScript", "React"] },
    { title: "دبلومة تطوير الخوادم", date: "فبراير ٢٠٢٥", body: "SEF Academy", tags: ["98.1%", "Node.js", "Express", "MongoDB"] }
  ],
};

const en: Strings = {
  brand: "Abdallah Abo Bakr",
  workTitle: "Selected work",
  contactLink: "Get in touch",
  aboutLink: "About me",
  role: "Full-stack developer · Frontend focus",
  title1: "Abdallah",
  title2: "Abo Bakr",
  lead: "I’m Abdallah from Mansoura. I started by learning how to build interfaces. Today at Vlora, part of TAR Group, I build both the screen you use and the code that powers it on the server.",
  explore: "Explore my work",
  cv: "Download résumé",
  cvFile: "Abdallah_Abo_Bakr_CV.pdf",
  workNote: "From private client platforms to team and personal projects. Open any project for a tour of its real screens.",
  replay: "Replay card motion",
  openProject: "Open project",
  aboutCopy: "If I were explaining my work to one of my siblings, I’d start with a single question: the teacher pressed generate, typed the topic and level, and the backend called an external AI provider with the teacher’s encrypted key — returning a question draft, ready for review.",
  aboutCopy2: "The draft never publishes itself. The teacher reads it, edits the wording — or rejects it — and only an approved question enters the bank. The student starts with an exam code, and the platform logs exactly what each exam’s settings ask for: tab switches, fullscreen exits, copy and paste — warnings and violation counters per type. That is deterrence and traceability, not a guarantee nobody will try.",
  aboutCopy3: "For essay answers, the external provider suggests a score and feedback, and the teacher reviews and adjusts them before approving. The result reaches the student instantly or after the teacher’s approval, depending on each exam’s setting — and every grade carries its source: AI, teacher-modified, or manual. Exam security and assisted AI are what set this product apart, together.",
  contactNote: "Have a project or collaboration in mind? Reach me directly.",
  whatsapp: "Message me on WhatsApp",
  email: "Send me an email",
  prototype: "Abdallah Abo Bakr · Portfolio",
  choose: "Back to top",
  day: "Light",
  night: "Dark",
  setDay: "Switch to light mode",
  setNight: "Switch to dark mode",
  pause: "Pause motion",
  play: "Play motion",
  lang: "العربية",
  soundLabel: "Sound",
  controlsIntro: "Sound and motion are on by default. Audio starts after your first tap or click. Use the speaker above to mute, or Ⅱ to pause motion.",
  controlsGuide: "Use the speaker above to change sound and the button beside it to control motion.",
  soundBlocked: "Your browser paused audio. Tap the page to try again.",
  soundUnavailable: "Audio unavailable in this browser",
  systemMotion: "Reduced motion is on in system settings",
  soundOnTitle: "Enable sound",
  soundOffTitle: "Mute sound",
  nav: "Main navigation",
  quiet: "Motion is paused. You can turn it on at the top of the page.",
  storyTitle: "How I became a developer",
  storyIntro: "Scroll through my story or choose a chapter.",
  skillsTitle: "Skills & tools",
  skillsVoice: "Taking a task from the screen to the database changed the tools I reach for every day.",
  educationTitle: "Education & certifications",
  educationVoice: "Before my first team task, I was learning how to build things myself. These are the places I started.",
  languagesTitle: "Languages",
  languagesVoice: "On the Kuwait law-office project, I worked on the same interface in Arabic and English.",
  journeyHead: "One question’s journey inside Exam Gateway",
  journeyNote: "Private client platform",
  securityNote: "Exam security is deterrence and traceability — a browser alone can’t stop every attempt; it records and counts them.",
  stations: ["The teacher writes one question idea", "The backend calls an external AI provider", "Review, edit and approval", "The student takes the exam — events logged", "AI-assisted grading"],
  stops: [
    { title: "The teacher writes one question idea", body: "On the wizard screen they pick the grade, subject and curriculum, describe what they want, and one press opens a generation job on the server.", trace: "teacher  →  POST /api/exam-generation" },
    { title: "The backend calls an external AI provider", body: "The API calls the provider the teacher linked — OpenAI, Anthropic or Gemini — using that teacher’s encrypted key, and returns the draft as structured text.", trace: "backend  →  provider api  →  draft" },
    { title: "Review, edit and approval", body: "The draft reaches the teacher for review: reword it, reject it, or approve it. Only an approved question enters the bank, and exams are assembled from it.", trace: "draft  →  reviewed  →  bank ✓" },
    { title: "The student takes the exam — events logged", body: "The exam opens with a start code. Depending on each exam’s settings the platform tracks tab switches, fullscreen exits, copy and paste and dev-tools — recording warnings and violation counters per attempt.", trace: "attempt  →  events  →  warnings" },
    { title: "AI-assisted grading", body: "For the essay answer, the external provider suggests a score and feedback; the teacher reviews and adjusts them. Results release instantly or after approval per exam setting, with every grade’s source documented.", trace: "essay  →  ai score  →  teacher ✓" }
  ],
  layerDb: "Attempt record",
  layerApi: "Server",
  layerUi: "Teacher screen",
  layerUiHint: "Question draft",
  separate: "Separate the platform layers",
  chapters: ["Beginnings", "Teamwork", "Joining Vlora", "Alongside Vlora", "Today"],
  skillTabs: ["Frontend", "Backend", "Tools", "People skills"],
  labels: { live: "Visit live site", repo: "Source code", team: "Team repository", privateBadge: "Private", teamBadge: "Team project", personalBadge: "Personal project" },
  privateNotice: "Built for a private client. Its code and running system stay private. These screens come from the running system with demo data.",
  shotKicker: "Real screen · ",
  closeProject: "Close project",
  cityClose: "Close map",
  mapLink: "Open map",
  mapFullLink: "Open the full map on OpenStreetMap",
  mapCaption: "Mansoura and the Damietta branch of the Nile — city coordinates 31.03757° N, 31.38649° E",
  mapCredit: "© OpenStreetMap contributors",
  photoCaption: "Mansoura",
  photoCredit: "The Nile at Mansoura · photo by Muhammad Abul-Futooh · CC BY-SA 4.0 · Wikimedia Commons",
  printReveal: "Reveal the Nile photo",
  printBack: "Put the photo back",
  workflowLabel: "Workflow",
  roleLabel: "My role",
  prev: "Previous",
  next: "Next",
  folioCoverTitle: "My academic record",
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "Conversational" }
  ],
  education: [
    { title: "Bachelor’s degree, in progress", date: "October 2022 – Present", body: "Al-Azhar University, Mansoura" },
    { title: "Frontend Web Development Diploma", date: "January 2024", body: "SEF Academy", tags: ["97.84%", "HTML", "CSS", "JavaScript", "React"] },
    { title: "Backend Web Development Diploma", date: "February 2025", body: "SEF Academy", tags: ["98.1%", "Node.js", "Express", "MongoDB"] }
  ],
};

export const strings: Record<Locale, Strings> = { ar, en };

/* ── Story chapters (GitHub-exact casing) ── */
interface Chapter {
  company: string;
  date: string;
  title: string;
  body: string;
  role: string;
  kind: "chapter-paper" | "chapter-branches" | "chapter-product" | "chapter-bilingual" | "chapter-stack";
}

const storyAr: Chapter[] = [
  { company: "SEF Academy", date: "أكتوبر – ديسمبر ٢٠٢٣", title: "أول واجهة بنيتها", role: "متدرّب تطوير واجهات · عن بُعد", kind: "chapter-paper",
    body: "أنا عبدالله محمد أبو بكر من المنصورة. وأنا بدرس في جامعة الأزهر، بدأت أتعلّم تطوير الويب عن بُعد في SEF Academy. كنت أكتب الصفحة بـHTML وCSS، وأستخدم Bootstrap عشان تفضل مقروءة على الموبايل، وبـJavaScript أخليها تستجيب للي بيستخدمها." },
  { company: "Web Masters Software Development", date: "سبتمبر ٢٠٢٥", title: "من صفحة لمكوّنات بيطوّرها فريق", role: "تدريب واجهات بـReact · عن بُعد", kind: "chapter-branches",
    body: "بعد دبلومتي الفرونت والباك، دخلت تدريب React في Web Masters. بقيت أقسّم الواجهة لمكوّنات وأجرّبها جوّه تطبيق تفاعلي. ومع Git وGitHub، اتعلّمت أشارك تعديلاتي وأكمّل على شغل زملائي." },
  { company: "Vlora · TAR Group", date: "من أكتوبر ٢٠٢٥", title: "بقيت مسؤول عن واجهات منتج", role: "مطوّر واجهات أمامية · دوام كامل", kind: "chapter-product",
    body: "في أكتوبر انضمّيت إلى Vlora ضمن TAR Group بدوام كامل عن بُعد. أول تلات شهور كان تركيزي على الفرونت إند. كنت أضيف خصائص للمنتج وأرجع للواجهات الموجودة عشان أطوّرها وأصونها." },
  { company: "Creative Thinks · Kuwait", date: "نوفمبر ٢٠٢٥ – مايو ٢٠٢٦", title: "واجهة واحدة باتجاهين", role: "مطوّر واجهات أمامية · دوام جزئي", kind: "chapter-bilingual",
    body: "وبالتوازي مع Vlora، اشتغلت عن بُعد بدوام جزئي مع Creative Thinks في الكويت. بنيت واجهات لنظام إدارة مكاتب محاماة بالعربي والإنجليزي. لما تتغيّر اللغة بيتغيّر اتجاه الشاشة كلها، وربطت تسجيل الدخول والمرفقات وصلاحيات كل دور بواجهات REST." },
  { company: "Vlora · TAR Group", date: "بعد أول ٣ شهور – حتى الآن", title: "دلوقتي بنفّذ على الناحيتين", role: "تطوير واجهات وخوادم · دوام كامل عن بُعد", kind: "chapter-stack",
    body: "بعد أول تلات شهور في Vlora ضمن TAR Group، الباك إند بقى جزء أساسي من شغلي. دلوقتي بنفّذ بنفسي مهام الفرونت والباك، بما فيها الـAPI اللي بتربطهم. هنا تقدر تشوف الرحلة دي في مشاريعي، من الشاشة اللي بتتعامل معاها لحد البيانات اللي بترجع لها." },
];
const storyEn: Chapter[] = [
  { company: "SEF Academy", date: "October – December 2023", title: "Building my first interfaces", role: "Frontend trainee · Remote", kind: "chapter-paper",
    body: "I’m Abdallah Mohamed Abo Bakr from Mansoura. While studying at Al-Azhar University, I trained remotely with SEF Academy. I built pages with HTML and CSS, made them responsive with Bootstrap and added interactions with JavaScript." },
  { company: "Web Masters Software Development", date: "September 2025", title: "From a page to components a team can build on", role: "Frontend internship with React · Remote", kind: "chapter-branches",
    body: "After my frontend and backend diplomas, I joined the React internship at Web Masters. I broke interfaces into components and put them together in interactive applications. Working with Git and GitHub taught me how to share changes and build on my teammates’ work." },
  { company: "Vlora · TAR Group", date: "From October 2025", title: "Taking ownership of product interfaces", role: "Frontend developer · Full-time", kind: "chapter-product",
    body: "In October I joined Vlora, part of TAR Group, in a full-time remote role. For my first three months I focused on the frontend, adding product features and maintaining the interfaces already in use." },
  { company: "Creative Thinks · Kuwait", date: "November 2025 – May 2026", title: "One interface, two reading directions", role: "Frontend developer · Part-time", kind: "chapter-bilingual",
    body: "Alongside Vlora, I built a bilingual legal office system for Creative Thinks in Kuwait. Switching between Arabic and English reversed the layout. I connected sign-in, attachment management and role-based permissions to REST APIs." },
  { company: "Vlora · TAR Group", date: "After my first three months – present", title: "Today I work on both sides", role: "Frontend and backend work · Full-time, remote", kind: "chapter-stack",
    body: "After my first three months at Vlora, part of TAR Group, backend development became a substantial part of my role. I now implement both frontend and backend tasks myself, including the APIs connecting them. You can explore that work in my projects, from the screen you interact with to the data it uses." },
];
export const story: Record<Locale, Chapter[]> = { ar: storyAr, en: storyEn };

/* ── Skills groups (Apidog / Swagger UI / Scalar verified from official sites) ── */
const skillsAr = [
  { title: "تطوير الواجهات", items: ["HTML5", "CSS3", "JavaScript (ES6+)", "TypeScript", "React.js", "Next.js", "Vue.js", "Angular", "Bootstrap", "Tailwind CSS", "التصميم المتجاوب"] },
  { title: "الخادم وقواعد البيانات", items: ["Node.js", "Nest.js", "Express.js", "RESTful APIs", "JWT", "CRUD", "MongoDB", "Mongoose", "PostgreSQL", "AWS"] },
  { title: "أدوات التطوير والتكامل", items: ["Git / GitHub", "Postman", "Apidog", "Swagger UI", "Scalar", "npm", "VS Code", "Vercel", "ربط واجهات API", "إدارة الحالة · Hooks / Context / Redux"] },
  { title: "المهارات الشخصية", items: ["حلّ المشكلات", "العمل الجماعي", "التواصل", "إدارة الوقت", "التعلّم المستمر"] },
];
const skillsEn = [
  { title: "Frontend development", items: ["HTML5", "CSS3", "JavaScript (ES6+)", "TypeScript", "React.js", "Next.js", "Vue.js", "Angular", "Bootstrap", "Tailwind CSS", "Responsive Design"] },
  { title: "Backend & databases", items: ["Node.js", "Nest.js", "Express.js", "RESTful APIs", "JWT", "CRUD", "MongoDB", "Mongoose", "PostgreSQL", "AWS"] },
  { title: "Development tools & integration", items: ["Git / GitHub", "Postman", "Apidog", "Swagger UI", "Scalar", "npm", "VS Code", "Vercel", "API Integration", "State Management · Hooks / Context / Redux"] },
  { title: "Soft skills", items: ["Problem-Solving", "Teamwork", "Communication", "Time Management", "Continuous Learning"] },
];
export const skills = { ar: skillsAr, en: skillsEn };

/* ── Projects: exactly 7. Real screens + verified links and roles. ── */
export interface Shot { src: string; caption: string }
export interface ProjectLink { kind: "live" | "repo" | "team"; href: string }
export interface Project {
  id: string;
  name: string;
  category: string;
  summary: string;
  stack: string[];
  client: boolean;
  team?: boolean;
  about: string;
  workflow: string[];
  features: string[];
  role: string;
  cover: string | null;
  shots: Shot[];
  links: ProjectLink[];
}


export function getProjects(locale: Locale): Project[] {
  const AR = locale === "ar";
  const cover = (id: string, file: string) => `/projects/${id}/${file}`;

  return [
    {
      id: "exam",
      name: AR ? "منصة الامتحانات" : "Exam Gateway",
      category: AR ? "تكنولوجيا التعليم" : "Education technology",
      summary: AR
        ? "منصة امتحانات متعددة المراكز: المدرّس يبني بنك أسئلة وامتحانات محروسة بالإعدادات، والطالب يحل من المتصفح، والتصحيح يجمع التقييم الآلي المقترح بمراجعة بشرية."
        : "A multi-center exam platform: teachers build question banks and proctored exams, students take them in the browser, and grading pairs AI-suggested scores with human review.",
      stack: ["Next.js 16", "React 19", "NestJS 11", "MongoDB", "Redis", "JWT"],
      client: true,
      about: AR
        ? "رحلة سؤال واحد: من فكرة المدرّس، لمسودة يولّدها مزود ذكاء اصطناعي خارجي بمفتاح مشفّر، لمراجعة واعتماد، لامتحان محروس بأحداث مسجّلة، لتصحيح مقالي بمساعدة الذكاء الاصطناعي ومراجعة بشرية، ونتيجة تظهر حسب إعداد كل امتحان."
        : "One question’s journey: from a teacher’s idea, to a draft generated by an external AI provider with an encrypted key, through review and approval, a proctored attempt with logged events, AI-assisted essay grading with human review, and a result released per exam setting.",
      workflow: AR
        ? ["المدرّس يكتب الفكرة ويفتح مهمة توليد", "الخادم يستدعي المزود الخارجي ويرجّع مسودة", "مراجعة وتحرير واعتماد داخل بنك الأسئلة", "كود بدء → محاولة مراقبة بأحداث ومخالفات", "تقييم آلي مقترح → مراجعة بشرية → نتيجة"]
        : ["Teacher writes the idea, opens a generation job", "Backend calls the provider and returns a draft", "Review, edit, approval into the question bank", "Start code → proctored attempt with logged events", "AI-suggested grade → human review → result"],
      features: AR
        ? ["معالج توليد أسئلة بمزود خارجي بمفتاح المدرّس المشفّر (OpenAI / Anthropic / Gemini)", "إعدادات أمن لكل امتحان: حد تبديل التبويبات، خروج الشاشة الكاملة، منع النسخ واللصق وأدوات المطور — مع سجل تحذيرات ومخالفات وقلب سلوك", "تقييم مقالي بمساعدة الذكاء الاصطناعي يمر بمراجعة المدرّس، ومصدر كل درجة موثق (آلي / معدّل بشرًا / يدوي)", "النتيجة فورية أو بعد اعتماد المدرّس حسب إعداد كل امتحان، مع دعم عربي/إنجليزي RTL/LTR"]
        : ["AI question generation via the teacher’s encrypted provider key (OpenAI / Anthropic / Gemini)", "Per-exam security settings: tab-switch limits, fullscreen exits, copy/paste and dev-tools blocking — with a warnings, violations and behavior-scoring log", "Essay grading with AI suggestions reviewed by the teacher; every grade’s source documented (AI / teacher-modified / manual)", "Results released instantly or after teacher approval per exam setting, with Arabic/English RTL/LTR support"],
      role: AR ? "بناء المنصة كاملة: واجهة الطلاب والمدرسين، الخادم، ولوحة صاحب المنصة" : "Built the full platform: student and teacher apps, the API, and the platform-owner console",
      cover: cover("exam", "01-teacher-dashboard.webp"),
      shots: [
        { src: cover("exam", "01-teacher-dashboard.webp"), caption: AR ? "لوحة تحكم المدرّس" : "Teacher dashboard" },
        { src: cover("exam", "02-teacher-exams-list.webp"), caption: AR ? "قائمة الامتحانات وحالاتها" : "Exams list and states" },
        { src: cover("exam", "03-teacher-question-bank.webp"), caption: AR ? "بنك الأسئلة المعتمدة" : "Approved question bank" },
        { src: cover("exam", "04-teacher-ai-wizard.webp"), caption: AR ? "معالج التوليد بالذكاء الاصطناعي" : "AI generation wizard" },
        { src: cover("exam", "05-teacher-exam-builder.webp"), caption: AR ? "بناء الامتحان وإعداداته" : "Exam builder and settings" },
        { src: cover("exam", "06-teacher-grading-queue.webp"), caption: AR ? "طابور التصحيح المعلق" : "Pending grading queue" },
        { src: cover("exam", "07-teacher-grading-detail.webp"), caption: AR ? "تصحيح الإجابات المقالية" : "Essay grading screen" },
        { src: cover("exam", "08-teacher-exam-results.webp"), caption: AR ? "نتائج الامتحان وإحصاؤها" : "Exam results and statistics" },
        { src: cover("exam", "09-teacher-reports.webp"), caption: AR ? "التقارير" : "Reports" },
        { src: cover("exam", "12-student-take-exam.webp"), caption: AR ? "بوابة بدء الامتحان بكود وتعليمات الأمن" : "Start gate with code and security instructions" },
        { src: cover("exam", "12-student-in-exam.webp"), caption: AR ? "شاشة الحل بالمؤقّت وسجل المخالفات" : "Exam screen with timer and violations log" },
        { src: cover("exam", "14-student-result-detail.webp"), caption: AR ? "نتيجة الطالب بدرجة وملاحظات كل سؤال" : "Student result with per-question scores and feedback" },
      ],
      links: [],
    },
    {
      id: "atyb",
      name: AR ? "نظام الأطيب" : "Al-Ateeb",
      category: AR ? "إدارة العمليات اللوجستية" : "Logistics operations",
      summary: AR
        ? "نظام تشغيل لعميل خاص يدير دورة الطلب كاملة: استقبال، مراجعة وتأكيد، تجهيز، انتظار طيار، تسليم — مع أدوار وصلاحيات منفصلة لكل قسم."
        : "A private operations system running the full order cycle: receiving, review and confirmation, preparation, courier waiting and delivery — with separate roles and permissions per team.",
      stack: ["React", "TypeScript", "Express", "MongoDB", "JWT"],
      client: true,
      about: AR
        ? "من استلام الطلب لحد التسليم، كل قسم بيشوف دوره في نفس دورة العمل: حالات موثقة (تم الاستقبال → تحت المراجعة → تم التأكيد → جاري التجهيز → تم التجهيز → في انتظار الطيار → تم التسليم)، وأدوار مستقلة بصلاحيات لكل دور."
        : "From intake to delivery, every team sees its part of one cycle: documented statuses (Received → Under Review → Confirmed → In Preparation → Prepared → Waiting for Courier → Handed Over) and independent roles with scoped permissions.",
      workflow: AR
        ? ["إنشاء الطلب ببيانات العميل وسلته", "مراجعة وتأكيد الطلب", "التجهيز وتحديث الحالة", "انتظار الطيار والتسليم", "سجل الطلبات والتحليلات والتقارير"]
        : ["Create the order with customer data and cart", "Review and confirm", "Prepare and update the status", "Courier waiting and delivery", "Order history, analytics and reports"],
      features: AR
        ? ["لوحات منفصلة للاستلام والتحضير والشحن مع تحويلات حالة موثقة", "أدوار النظام: موظف استقبال، تحضير، طيار، إدارة، مدير عام — بمصفوفة صلاحيات لكل دور", "إدارة العملاء والمنتجات والموظفين وإعدادات النظام", "تحليلات تشغيلية وسجل طلبات كامل مع بحث وتصفية"]
        : ["Dedicated receiving, preparation and shipping boards with documented status transitions", "Roles: receiving officer, preparation officer, courier, management, general manager — each with a permission matrix", "Customer, product, staff and settings management", "Operational analytics and a full searchable order history"],
      role: AR ? "بناء واجهة التشغيل والخادم بالكامل (React + Express) بصلاحيات كل دور" : "Built the entire operations UI and API (React + Express) with role-based permissions",
      cover: cover("atyb", "03-receiving.webp"),
      shots: [
        { src: cover("atyb", "03-receiving.webp"), caption: AR ? "إنشاء الطلب: بيانات العميل والسلّة" : "Order creation: customer data and cart" },
        { src: cover("atyb", "04-preparation.webp"), caption: AR ? "لوحة التحضير وحالات الطلبات" : "Preparation board and order statuses" },
        { src: cover("atyb", "05-shipping.webp"), caption: AR ? "قائمة الشحن والمندوبين" : "Shipping queue and couriers" },
        { src: cover("atyb", "06-order-history.webp"), caption: AR ? "سجل الطلبات الكامل" : "Full order history" },
        { src: cover("atyb", "07-analytics.webp"), caption: AR ? "تحليل البيانات التشغيلية" : "Operational analytics" },
        { src: cover("atyb", "10-staff-roles.webp"), caption: AR ? "الأدوار ومصفوفة الصلاحيات" : "Roles and permissions matrix" },
      ],
      links: [],
    },
    {
      id: "lab",
      name: AR ? "نظام إدارة المعمل" : "Laboratory Management",
      category: AR ? "إدارة المختبرات الطبية" : "Laboratory operations",
      summary: AR
        ? "نظام يعمل محليًا في المعمل، ويتابع الزيارة من تسجيل العميل واختيار التحاليل لحد التحصيل والتقرير المالي."
        : "A system that runs locally in the lab and follows each visit from client registration and test selection through payment and reporting.",
      stack: ["React", "NestJS", "Prisma", "PostgreSQL"],
      client: true,
      about: AR
        ? "موظف الاستقبال بيفتح زيارة، وبيسجّل التحاليل والمبلغ المدفوع. من نفس السجل يقدر يعرف المتبقي، وفي نهاية اليوم يراجع الزيارات والمقبوضات في التقرير المالي."
        : "Reception opens a visit, selects the requested tests and records the payment. Staff can look up the remaining balance on that visit and reconcile the day’s visits and receipts in the financial report.",
      workflow: AR
        ? ["تسجيل العميل وبياناته", "فتح زيارة وتحديد التحاليل", "تسجيل المدفوعات ومتابعة المتبقي", "بحث التحاليل والتقارير المالية", "لوحة مؤشرات اليوم"]
        : ["Register the client", "Open a visit and pick analyses", "Record payments and track balances", "Analysis search and financial reports", "Today’s KPI dashboard"],
      features: AR
        ? ["لوحة مؤشرات سريعة لليوم: الزيارات، التحاليل، المقبوضات والمتأخرات", "سجل عملاء وزيارات مع بحث وتحليلات", "بحث التحاليل وعرض المدفوعات والمتبقي لكل زيارة", "تقارير مالية بالعربي والإنجليزي"]
        : ["Today’s KPI dashboard: visits, analyses, receipts and late payments", "Client and visit records with search", "Analysis search with per-visit payments and balances", "Financial reports in Arabic and English"],
      role: AR ? "طوّرت الواجهة والـ API وقاعدة البيانات، وجهزت النظام للتشغيل محليًا عند العميل." : "I built the frontend, API and database and prepared the system to run locally at the client’s lab.",
      cover: cover("lab", "01-dashboard.webp"),
      shots: [
        { src: cover("lab", "01-dashboard.webp"), caption: AR ? "لوحة مؤشرات اليوم" : "Today’s KPI dashboard" },
        { src: cover("lab", "02-customers.webp"), caption: AR ? "العملاء النشطون" : "Active clients" },
        { src: cover("lab", "03-visits.webp"), caption: AR ? "الزيارات والمدفوعات" : "Visits and payments" },
        { src: cover("lab", "04-analysis-search.webp"), caption: AR ? "بحث التحاليل" : "Analysis search" },
        { src: cover("lab", "05-reports.webp"), caption: AR ? "التقارير المالية" : "Financial reports" },
      ],
      links: [],
    },
    {
      id: "msg",
      name: "MsgFlow",
      category: AR ? "تحليلات المحادثات" : "Message analytics",
      summary: AR
        ? "لوحة تتبّع تسجّل رسائل WhatsApp وMessenger وInstagram يدويًا وتعرض التحويلات حسب القناة، مع تقارير PDF وحفظ محلي."
        : "A tracking dashboard for manually logging WhatsApp, Messenger and Instagram messages and conversions per channel, with PDF reports and local storage.",
      stack: ["React", "TypeScript", "Recharts", "Zustand"],
      client: false,
      about: AR
        ? "أداة صغيرة بتساعد صاحب نشاط يتابع رسائل قنوات التواصل وتحويلاتها البيعية: تسجيل سريع باختصارات، تحليل فوري، وتقرير PDF جاهز للحفظ — كله محليًا على الجهاز."
        : "A small tool for tracking messaging channels and their sales conversions: quick logging with keyboard shortcuts, instant analytics, and a saved PDF report — all on-device.",
      workflow: AR
        ? ["تسجيل رسالة أو تحويل لقناة (أو باختصار لوحة المفاتيح)", "متابعة العدّادات ومعدل التحويل الإجمالي", "مقارنة القنوات من الرسوم", "توليد تقرير PDF وحفظه محليًا"]
        : ["Log a message or conversion per channel (or with shortcuts)", "Watch counters and the overall conversion rate", "Compare channels in the charts", "Generate the PDF report and store it locally"],
      features: AR
        ? ["تتبع WhatsApp وMessenger وInstagram باختصارات Press 1/2/3", "رسوم تحويل فورية: التقسيم ومقارنة القنوات", "تصدير تقارير PDF", "حفظ محلي بالكامل بدون خادم"]
        : ["WhatsApp, Messenger and Instagram tracking with Press 1/2/3 shortcuts", "Instant conversion charts: split and channel comparison", "PDF report export", "Fully local storage with no server"],
      role: AR ? "بناء الواجهة والمنطق كاملًا — مشروع شخصي منشور بكود عام" : "Built the entire UI and logic — a personal project with public source",
      cover: cover("msg", "01-dashboard.webp"),
      shots: [
        { src: cover("msg", "01-dashboard.webp"), caption: AR ? "لوحة التتبع بقنواتها" : "Tracking dashboard with channels" },
        { src: cover("msg", "02-whatsapp-channel.webp"), caption: AR ? "تسجيل رسائل وتحويل واتساب" : "Logging WhatsApp messages and sales" },
        { src: cover("msg", "03-totals-all-channels.webp"), caption: AR ? "الإجماليات ومقارنة القنوات" : "Totals and channel comparison" },
        { src: cover("msg", "04-report.webp"), caption: AR ? "توليد تقرير PDF" : "Generating the PDF report" },
      ],
      links: [
        { kind: "live", href: "https://msg-flow-nu.vercel.app" },
        { kind: "repo", href: "https://github.com/Abdallah-m-Bakr/MsgFlow" },
      ],
    },
    {
      id: "career",
      name: "CareerPilot",
      category: AR ? "منصة سير ذاتية" : "Résumé platform",
      summary: AR
        ? "منشئ سير ذاتية مدعوم بالذكاء الاصطناعي بالعربي والإنجليزي، مع لوحة لإدارة الخبرات والقسم والمهارات. طوّرت الواجهة وربطتها بالخادم ونشرتها على AWS."
        : "An AI-assisted résumé builder in Arabic and English with a dashboard for experience, education and skills. I built the frontend, wired it to the API and deployed it to AWS.",
      stack: ["Frontend", "REST API", "AWS", "HTTPS"],
      client: false,
      team: true,
      about: AR
        ? "مشروع فريق: الكود الأصلي لزميلي في الفريق (MoazSayedDev/career-pilot)، ودوري كان تنفيذ الواجهة كاملة وربطها بالخادم، ثم النشر على AWS مع إعداد الدومين واتصال HTTPS."
        : "A team project: the original source is my teammate’s (MoazSayedDev/career-pilot). My part was building the full frontend, integrating the API, and deploying to AWS with a domain and HTTPS.",
      workflow: AR
        ? ["إنشاء سيرة بالذكاء الاصطناعي أو البناء اليدوي", "إدارة الخبرات والبيانات الشخصية والأقسام", "المهارات والتحسينات المقترحة", "النسخة النهائية والتصدير"]
        : ["Create a résumé with AI or build it manually", "Manage experience, personal data and sections", "Skills and suggested improvements", "Final version and export"],
      features: AR
        ? ["منشئ سير ذاتية بمساعدة الذكاء الاصطناعي (عربي RTL وإنجليزي LTR)", "لوحة تحكم للخبرات والبيانات الشخصية والأقسام والمهارات", "واجهة متجاوبة مع تبديل اللغة والوضع", "نشر على AWS بدومين واتصال مشفّر HTTPS"]
        : ["AI-assisted résumé builder (Arabic RTL and English LTR)", "Dashboard for experience, personal data, sections and skills", "Responsive UI with language and theme switching", "Deployed on AWS with a domain and HTTPS"],
      role: AR ? "تطوير الواجهة وربطها بالخادم، والنشر على AWS — الكود الأصلي للفريق" : "Frontend development, API integration and AWS deployment — original source owned by the team",
      cover: cover("career", "01-landing-hero.webp"),
      shots: [
        { src: cover("career", "01-landing-hero.webp"), caption: AR ? "الصفحة التعريفية (عربي RTL)" : "Landing page (Arabic RTL)" },
        { src: cover("career", "02-features.webp"), caption: AR ? "المميزات" : "Features" },
        { src: cover("career", "03-how-it-works.webp"), caption: AR ? "كيف يعمل" : "How it works" },
        { src: cover("career", "04-login.webp"), caption: AR ? "بوابة الدخول" : "Sign-in" },
      ],
      links: [
        { kind: "live", href: "https://free-career-pilot.duckdns.org/" },
        { kind: "team", href: "https://github.com/MoazSayedDev/career-pilot" },
      ],
    },
    {
      id: "dunkin",
      name: "Dunkin Donut",
      category: AR ? "تجارة إلكترونية · تدريب" : "E-commerce · Internship",
      summary: AR
        ? "واجهة متجر دونات متجاوبة: من الصفحة الرئيسية للمتجر، لاختيار المنتجات وإضافتها للسلة، لملخص الطلب بالكميات والإجماليات."
        : "A responsive donut storefront: from the home page to the shop, adding products to the cart and the order summary with quantities and totals.",
      stack: ["React", "Redux", "Bootstrap"],
      client: false,
      team: true,
      about: AR
        ? "تاسك تدريبي اشتغلت عليه ضمن فريق: مساهمتي في واجهة المتجر وسلة Redux — من صفحات المتجر لملخص الطلب."
        : "An internship task built with a team: I contributed to the storefront UI and the Redux cart — from shop pages to the order summary.",
      workflow: AR
        ? ["تصفح الصفحة الرئيسية والمتجر", "اختيار المنتج وإضافته للسلة", "تعديل الكميات داخل السلة", "مراجعة ملخص الطلب"]
        : ["Browse home and shop", "Pick a product and add it to the cart", "Adjust quantities in the cart", "Review the order summary"],
      features: AR
        ? ["سلة مشتريات بإدارة Redux مع تعديل الكميات", "شبكة منتجات بأسعار وصفحات داخلي", "تصميم متجاوب بـBootstrap مع حركة انتقال سلسة"]
        : ["Redux-powered cart with quantity editing", "Product grid with prices and inner pages", "Responsive Bootstrap layouts with smooth transitions"],
      role: AR ? "مساهمة ضمن فريق في واجهة المتجر وسلة Redux" : "Team contribution to the storefront UI and Redux cart",
      cover: cover("dunkin", "01-home.webp"),
      shots: [
        { src: cover("dunkin", "01-home.webp"), caption: AR ? "واجهة المتجر" : "Storefront" },
        { src: cover("dunkin", "02-shop.webp"), caption: AR ? "شبكة المنتجات بأسعارها" : "Product grid with prices" },
        { src: cover("dunkin", "03-added-to-cart.webp"), caption: AR ? "إضافة منتجات للسلة" : "Products added to the cart" },
        { src: cover("dunkin", "04-cart.webp"), caption: AR ? "السلة وملخص الطلب" : "Cart and order summary" },
        { src: cover("dunkin", "05-about.webp"), caption: AR ? "صفحة عن المتجر" : "About page" },
      ],
      links: [
        { kind: "live", href: "https://internship-task-dunkin-donut.vercel.app" },
        { kind: "repo", href: "https://github.com/Abdallah-m-Bakr/Internship-task-Dunkin-Donut" },
      ],
    },
    {
      id: "basket",
      name: "Basket",
      category: AR ? "متجر إلكتروني" : "Grocery storefront",
      summary: AR
        ? "متجر بقالة أونلاين عملت عليه مع فريق: شبكة منتجات وبحث، سلة بتعديل الكميات، وملخص طلب بالشحن والإجمالي."
        : "An online grocery store built with a team: a product grid with search, a cart with quantity editing, and an order summary with shipping.",
      stack: ["React", "Redux", "i18next"],
      client: false,
      team: true,
      about: AR
        ? "متجر إلكتروني بعمل جماعي: واجهة متعددة اللغات، سلة مشتريات كاملة، وتدفق شراء من التصفح للملخص. مساهمتي ضمن الواجهة وإدارة السلة."
        : "A team-built e-commerce app: a multilingual interface, a full shopping cart, and a purchase flow from browsing to the summary. I contributed to the UI and cart management.",
      workflow: AR
        ? ["تصفح المنتجات والفئات والبحث", "إضافة منتجات للسلة", "تعديل الكميات داخل السلة", "ملخص الطلب: المجموع والشحن والإجمالي"]
        : ["Browse products, categories and search", "Add products to the cart", "Edit quantities in the cart", "Order summary: subtotal, shipping, total"],
      features: AR
        ? ["واجهة متجر متعددة اللغات (i18next)", "سلة مشتريات بتعديل الكميات وملخص طلب", "بحث في المنتجات وشبكة فئات", "صفحات متجر كاملة: رئيسية، متجر، مدونة، تواصل"]
        : ["Multilingual storefront (i18next)", "Cart with quantity editing and an order summary", "Product search and category grid", "Full store pages: home, shop, blog, contact"],
      role: AR ? "مساهمة ضمن فريق في الواجهة وإدارة السلة" : "Team contribution to the storefront UI and cart management",
      cover: cover("basket", "01-home.webp"),
      shots: [
        { src: cover("basket", "01-home.webp"), caption: AR ? "الصفحة الرئيسية وشريط التوصيل" : "Home page and delivery banner" },
        { src: cover("basket", "02-shop.webp"), caption: AR ? "شبكة المنتجات والبحث" : "Product grid and search" },
        { src: cover("basket", "03-added-to-cart.webp"), caption: AR ? "إضافة ثلاث منتجات للسلة" : "Three products added to the cart" },
        { src: cover("basket", "04-cart.webp"), caption: AR ? "السلة وملخص الطلب" : "Cart and order summary" },
      ],
      links: [
        { kind: "live", href: "https://basket-grocery-sand.vercel.app" },
        { kind: "team", href: "https://github.com/Abdallah-m-Bakr/E-commerce-Internship" },
      ],
    },
  ];
}

export const site = {
  whatsapp: "https://wa.me/201010387272",
  whatsappLabel: "+20 101 038 7272",
  email: "mailto:Abdallah.m.abobakr@gmail.com",
  emailLabel: "Abdallah.m.abobakr@gmail.com",
  github: "https://github.com/Abdallah-m-Bakr",
  linkedin: "https://www.linkedin.com/in/abdallah-mohamed-690431381/",
  githubHandle: "@Abdallah-m-Bakr",
  cv: "/profile/cv.pdf",
  portrait: "/profile/portrait.webp",
  nilePhoto: "/art/mansoura-nile.webp",
  nilePhotoSource: "https://commons.wikimedia.org/wiki/File:Nile_River,_Mansoura,_Daqahleyya,_Egypt.jpg",
  osmEmbed:
    "https://www.openstreetmap.org/export/embed.html?bbox=31.3120%2C31.0060%2C31.4610%2C31.0690&layer=mapnik&marker=31.03757%2C31.38649",
  osmFull: "https://www.openstreetmap.org/?mlat=31.03757&mlon=31.38649#map=13/31.03757/31.38649",
  osmCopyright: "https://www.openstreetmap.org/copyright",
};

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://abdallahabobakr.vercel.app"
).replace(/\/$/, "");
