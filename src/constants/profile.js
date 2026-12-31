// Single source of truth for who I am and how to reach me.
// Everything else (Notes, Contact, Terminal, Resume, meta tags, static pages) reads from here.
// Fields set to `null` or `[]` are unconfirmed items ([REZA TO CONFIRM]) and are
// intentionally omitted from public output rather than published as guesses.

export const profile = {
  name: "Reza Abdollahi",
  firstName: "Reza",
  initials: "RA",
  photo: "/images/profile/reza.webp",
  role: "Full-Stack Software Engineer",
  subtitle: "AI-augmented product development · Persian-first SaaS",
  headline: "Full-Stack Software Engineer · AI-augmented product development · Persian-first SaaS",
  location: "Tehran, Iran · Remote, overlapping European working hours (UTC+3:30)",
  city: "Tehran, Iran",
  timezoneLabel: "UTC+3:30",
  timezone: "Asia/Tehran",
  email: "srezaabdollahi7@gmail.com",
  phone: "+98 921 981 1980",
  phoneHref: "tel:+989219811980",
  website: "https://srezadev.ir",
  resumeUrl: "/files/reza-abdollahi-resume.pdf",
  resumeOnePageUrl: "/files/reza-abdollahi-resume-1page.pdf",
  resumeFaUrl: "/files/reza-abdollahi-resume-fa.pdf",
  availability: "Open to freelance and full-time full-stack roles",
  remoteNote: "Remote-friendly · Replies within 1 business day",
  // [REZA TO CONFIRM: availability start date]
  availableFrom: null,
  // [REZA TO CONFIRM: contract type and payment route for international clients]
  contractingNote: null,
  education: "B.Sc. in Computer Engineering",
  university: "Azerbaijan Shahid Madani University · Tabriz, Iran",
  // [REZA TO CONFIRM: graduation year]
  graduationYear: null,
  summary: [
    "I'm a Full-Stack Software Engineer focused on AI-augmented product development and building practical, Persian-first SaaS and web applications.",
    "I work primarily with React, Next.js, TypeScript, Node.js and PostgreSQL, taking products from architecture and database design through UI, testing and deployment. I care about multi-tenant isolation, clean data modeling and software built right-to-left from day one.",
    "I also founded NextApps, a small digital product studio (launching soon). Recent work includes Dofixo, a live multi-tenant SaaS for repair workshops, YouTube Learner, a Persian-first AI study tool, and Finora, a self-hosted household finance manager on the Jalali calendar.",
  ],
  aiWorkflow:
    "AI-augmented development workflow (Claude, Antigravity and other agentic coding tools) for architecture exploration, implementation, debugging, research and product growth — with human-owned architecture, code review, security, testing and deployment.",
  // What I'm building and exploring right now.
  focus: [
    "Full-stack web applications and multi-tenant SaaS products",
    "AI-augmented product development and developer workflows",
    "Scalable backend APIs, data isolation and PostgreSQL architecture",
    "Open-source tools and Persian-first software",
  ],
  stack: ["React", "Next.js", "TypeScript", "Node.js", "Express", "NestJS", "PostgreSQL", "Prisma", "Docker"],
  motto: "Always learning, building, and turning ideas into reliable products.",
  // Proof strip: only verified counts are shown.
  // [REZA TO CONFIRM: Dofixo registered accounts and paying workshops/companies]
  proof: {
    dofixoAccounts: null,
    dofixoPayingWorkshops: null,
    dofixoSummary: "Dofixo: live multi-tenant SaaS for repair workshops",
  },
};

// Persian overrides, merged over `profile` when the site is in Persian.
export const profileFa = {
  name: "رضا عبداللهی",
  firstName: "رضا",
  role: "مهندس نرم‌افزار فول‌استک",
  subtitle: "توسعه محصول با کمک هوش مصنوعی · SaaS فارسی‌محور",
  headline: "مهندس نرم‌افزار فول‌استک · توسعه محصول با کمک هوش مصنوعی · SaaS فارسی‌محور",
  location: "تهران، ایران · دورکار، هم‌زمان با ساعات کاری اروپا (UTC+3:30)",
  city: "تهران، ایران",
  availability: "آماده همکاری فریلنس و تمام‌وقت در نقش فول‌استک",
  remoteNote: "مناسب همکاری دورکاری · پاسخ‌گویی حداکثر تا ۱ روز کاری",
  education: "کارشناسی مهندسی کامپیوتر",
  university: "دانشگاه شهید مدنی آذربایجان · تبریز",
  summary: [
    "مهندس نرم‌افزار فول‌استک هستم با تمرکز بر توسعه محصول با کمک هوش مصنوعی و ساخت SaaS و وب‌اپلیکیشن‌های کاربردی و فارسی‌محور.",
    "بیشتر با React، Next.js، TypeScript، Node.js و PostgreSQL کار می‌کنم و محصول را از معماری و طراحی پایگاه داده تا رابط کاربری، تست و استقرار پیش می‌برم. جداسازی داده‌های چندمستاجره، مدل‌سازی تمیز و طراحی راست‌به‌چپ از روز اول برایم اولویت دارد.",
    "بنیان‌گذار استودیوی محصولات دیجیتال NextApps (در حال راه‌اندازی) هم هستم. از کارهای اخیرم می‌توانم به دوفیکسو (یک SaaS فعال و چندمستاجره برای تعمیرگاه‌ها)، یوتیوب‌لرنر (ابزار مطالعه فارسی با هوش مصنوعی) و Finora (مدیریت مالی خودمیزبان با تقویم شمسی) اشاره کنم.",
  ],
  aiWorkflow:
    "جریان کاری توسعه با کمک هوش مصنوعی (Claude، Antigravity و سایر ابزارهای کدنویسی عامل‌محور) برای بررسی معماری، پیاده‌سازی، دیباگ، پژوهش و رشد محصول؛ در حالی که مالکیت معماری، بازبینی کد، امنیت، تست و استقرار کاملاً بر عهده من است.",
  focus: [
    "وب‌اپلیکیشن‌های فول‌استک و محصولات SaaS چندمستاجره",
    "توسعه محصول با کمک هوش مصنوعی و جریان‌های کاری توسعه‌دهنده‌ها",
    "APIهای مقیاس‌پذیر بک‌اند، جداسازی داده‌ها و معماری PostgreSQL",
    "ابزارهای متن‌باز و نرم‌افزارهای فارسی‌محور",
  ],
  motto: "همیشه در حال یادگیری، ساختن و تبدیل ایده به محصول قابل اعتماد.",
  proof: {
    dofixoAccounts: null,
    dofixoPayingWorkshops: null,
    dofixoSummary: "دوفیکسو: SaaS فعال و چندمستاجره برای تعمیرگاه‌ها",
  },
};

export const socials = [
  {
    id: "github",
    label: "GitHub",
    handle: "@Rezaabdollahi7",
    href: "https://github.com/Rezaabdollahi7",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "in/rezaabdollahi7",
    href: "https://www.linkedin.com/in/rezaabdollahi7/",
  },
  {
    id: "telegram",
    label: "Telegram",
    handle: "@rezaabdollahi7",
    href: "https://t.me/rezaabdollahi7",
  },
  {
    id: "email",
    label: "Email",
    handle: profile.email,
    href: `mailto:${profile.email}`,
  },
];

// Real experience. Unconfirmed dates, stacks, metrics, and permission-gated
// details are kept `null` / `false` until Reza confirms them.
export const experience = [
  {
    id: "siemenspart",
    role: "Software Engineer",
    company: "Siemenspart",
    companyUrl: null,
    // [REZA TO CONFIRM: start month/year]
    dates: "Present",
    // [REZA TO CONFIRM: permission to describe Dofixo's origin at Siemenspart]
    originConfirmed: false,
    summary: "Internal software development for repair and industrial-operations workflows.",
    // [REZA TO CONFIRM: 2–3 concrete outcomes/numbers + origin confirmation]
    bullets: [
      "Solo-shipped internal software end to end, from architecture and database design through UI, testing and deployment.",
    ],
  },
  {
    id: "nextapps",
    role: "Founder",
    company: "NextApps",
    // Live link intentionally withheld until nextapps.ir launches (planned 2027-01-08).
    companyUrl: null,
    status: "Launching soon",
    dates: "2026 – Present",
    summary: "Small digital product studio focused on web applications and Persian-first SaaS products.",
    bullets: [
      "Shipping products end to end across architecture, implementation, security review, testing and deployment, using an AI-augmented workflow.",
    ],
  },
  {
    id: "farmsens",
    role: "Software Developer",
    company: "FarmSens",
    companyUrl: "https://farm-sens.com",
    // [REZA TO CONFIRM: start–end month/year, approx. 2024–2025]
    dates: null,
    // [REZA TO CONFIRM: exact production stack (e.g. Python/Django or otherwise)]
    stack: null,
    summary:
      "Developed the FarmSens smart-agriculture and irrigation web application end to end: soil-sensor monitoring, irrigation and fertigation management, alerts, task calendar and historical trends.",
    bullets: [
      "Built soil-sensor monitoring views, irrigation/fertigation workflows, alert handling, a task calendar and historical trend screens end to end.",
    ],
    // Note: marketing site is in English while the logged-out app UI currently renders in Persian.
    note: "External product link shows the FarmSens platform site.",
  },
];

export const experienceFa = {
  siemenspart: {
    role: "مهندس نرم‌افزار",
    company: "زیمنس‌پارت",
    dates: "تا اکنون",
    summary: "توسعه نرم‌افزارهای داخلی برای جریان‌های کاری تعمیراتی و صنعتی.",
    bullets: [
      "توسعه و تحویل یکپارچه نرم‌افزارهای داخلی از معماری و طراحی پایگاه داده تا رابط کاربری، تست و استقرار.",
    ],
  },
  nextapps: {
    role: "بنیان‌گذار",
    company: "NextApps",
    status: "در حال راه‌اندازی",
    dates: "۲۰۲۶ – تا اکنون",
    summary: "استودیوی کوچک محصولات دیجیتال با تمرکز بر وب‌اپلیکیشن‌ها و محصولات SaaS فارسی‌محور.",
    bullets: [
      "ساخت و تحویل صفر تا صد محصولات در حوزه معماری، پیاده‌سازی، بازبینی امنیت، تست و استقرار با جریان کاری تقویت‌شده با هوش مصنوعی.",
    ],
  },
  farmsens: {
    role: "توسعه‌دهنده نرم‌افزار",
    company: "FarmSens",
    summary:
      "توسعه یکپارچه وب‌اپلیکیشن کشاورزی هوشمند و آبیاری FarmSens: پایش سنسور خاک، مدیریت آبیاری و کودآبیاری، هشدارها، تقویم کارها و روندهای تاریخی.",
    bullets: [
      "پیاده‌سازی نمایش پایش سنسور خاک، جریان‌های کاری آبیاری و کودآبیاری، هشدارها، تقویم کارها و صفحات روندهای تاریخی از صفر تا انتها.",
    ],
    note: "پیوند بیرونی به سایت معرفی پلتفرم FarmSens است.",
  },
};

// Languages. English proficiency level intentionally omitted until confirmed.
// [REZA TO CONFIRM: English proficiency level, e.g. professional working proficiency]
export const languages = [
  { language: "Persian", level: "Native" },
  { language: "English", level: null },
];

export const languagesFa = [
  { language: "فارسی", level: "زبان مادری" },
  { language: "انگلیسی", level: null },
];

// Testimonials: ONLY populate with real quotes supplied by Reza with name,
// company/role and permission. While empty, the section stays hidden in production.
export const testimonials = [];

export const skillCategoriesFa = {
  Frontend: "فرانت‌اند",
  Backend: "بک‌اند",
  Database: "پایگاه داده",
  "UI & Motion": "رابط کاربری و انیمیشن",
  "DevOps & Tooling": "DevOps و ابزارها",
  "Testing & Quality": "تست و کیفیت",
  "AI Workflows": "جریان‌های کاری هوش مصنوعی",
};

// Skills aligned strictly with evidence in the active portfolio projects.
// [REZA TO CONFIRM: keep Python/Django as production skill with evidence, or remove from LinkedIn]
export const skills = [
  {
    category: "Frontend",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Astro", "Vite", "Zustand"],
  },
  {
    category: "Backend",
    items: ["Node.js", "Express", "NestJS", "Prisma", "TypeORM", "Auth.js", "Zod", "OpenAPI"],
  },
  {
    category: "Database",
    items: ["PostgreSQL", "Row-Level Security", "Redis"],
  },
  {
    category: "UI & Motion",
    items: ["Tailwind CSS", "Radix UI", "GSAP", "Three.js", "Recharts"],
  },
  {
    category: "DevOps & Tooling",
    items: ["Docker", "Caddy", "Git", "GitHub", "GitHub Actions", "Turborepo"],
  },
  {
    category: "Testing & Quality",
    items: ["Playwright", "Vitest", "Storybook"],
  },
  {
    category: "AI Workflows",
    items: ["OpenAI-compatible APIs", "Structured outputs (Zod)", "AI-augmented development (Claude, Antigravity)"],
  },
];

// Things I've actually said about myself (GitHub profile + old about-me).
export const funFacts = [
  "I refactor code because the indentation was slightly off, and somehow end up rewriting the whole component. Worth it.",
  "I believe the right mechanical keyboard switch can boost productivity by 200%.",
  "Most of my design inspiration happens in a rabbit hole at midnight.",
  "I'm always one VS Code extension away from the perfect setup.",
];

export const funFactsFa = [
  "کد را فقط به خاطر یک تورفتگی نامرتب ری‌فکتور می‌کنم و آخرش کل کامپوننت را از نو می‌نویسم. می‌ارزد.",
  "معتقدم سوییچ درست کیبورد مکانیکی می‌تواند بهره‌وری را ۲۰۰٪ بالا ببرد.",
  "بیشتر الهام‌های طراحی‌ام نیمه‌شب و وسط گشت‌وگذار بی‌پایان در اینترنت پیدا می‌شوند.",
  "همیشه فقط یک افزونه VS Code با ستاپ ایده‌آل فاصله دارم.",
];
