// Notes app content. Inspired by alanagoyal.com: the "about" lives in Notes.
// Inline syntax: [label](https://…) opens a link, [label](app:safari/dofixo)
// opens a window (app:<window>/<optional data id>).

import {
  profile,
  profileFa,
  experience,
  experienceFa,
  skills,
  skillCategoriesFa,
  languages,
  languagesFa,
  funFacts,
  funFactsFa,
} from "./profile";

const formatExpItems = (list) =>
  list.map((e) => {
    const header = e.dates ? `${e.role} — ${e.company} (${e.dates})` : `${e.role} — ${e.company}`;
    const link = e.companyUrl ? ` · [${e.companyUrl.replace(/^https?:\/\//, "")}](${e.companyUrl})` : "";
    const status = e.status ? ` · ${e.status}` : "";
    return `${header}${status}${link}: ${e.summary}`;
  });

const formatLangs = (list) =>
  list.map((l) => (l.level ? `${l.language} (${l.level})` : l.language)).join(" · ");

export const notes = [
  {
    id: "about",
    title: "about me",
    emoji: "👋",
    pinned: true,
    date: "Dec 2026",
    blocks: [
      { type: "h1", text: `hey, I'm ${profile.firstName}` },
      { type: "p", text: profile.headline },
      { type: "p", text: profile.location },
      { type: "p", text: profile.summary[0] },
      { type: "p", text: profile.summary[1] },
      { type: "h2", text: "AI-augmented workflow" },
      { type: "p", text: profile.aiWorkflow },
      { type: "h2", text: "experience" },
      { type: "ul", items: formatExpItems(experience) },
      { type: "h2", text: "currently building and exploring" },
      { type: "ul", items: profile.focus },
      { type: "p", text: `Tech stack: ${profile.stack.join(" · ")}` },
      { type: "h2", text: "selected work" },
      {
        type: "ul",
        items: [
          "Running [Dofixo](app:safari/dofixo) — live multi-tenant SaaS, 100+ users.",
          "Built [YouTube Learner](app:safari/youtube-learner), a Persian-first AI tool for learning from English YouTube videos.",
          "Building [Finora](app:safari/finora), an open-source, self-hosted finance manager.",
          "Co-built a [secure multi-tenant assessment dashboard](app:safari/assessment) (team project with omid-baghery) with NestJS and Next.js.",
          "Founded [NextApps](app:safari/nextapps), a small digital product studio (launching soon).",
        ],
      },
      { type: "h2", text: "languages" },
      { type: "p", text: formatLangs(languages) },
      { type: "p", text: profile.motto },
      { type: "h2", text: "elsewhere" },
      {
        type: "ul",
        items: [
          "[GitHub](https://github.com/Rezaabdollahi7)",
          "[LinkedIn](https://www.linkedin.com/in/rezaabdollahi7/)",
          "[Telegram](https://t.me/rezaabdollahi7)",
          `[${profile.email}](mailto:${profile.email})`,
        ],
      },
      {
        type: "p",
        text: `${profile.availability}. ${profile.remoteNote}. [Send me a message](app:mail) or [read my resume](app:resume).`,
      },
    ],
  },
  {
    id: "building",
    title: "what I'm building",
    emoji: "🛠️",
    pinned: true,
    date: "Dec 2026",
    blocks: [
      { type: "h1", text: "what I'm building" },
      {
        type: "p",
        text: "Most of my recent work is Persian-first software: right-to-left from the start, Jalali dates, Persian numerals. Not translations of Western apps.",
      },
      { type: "h2", text: "Dofixo" },
      {
        type: "p",
        text: "Repair workshops run their whole shop in it: device intake, repair status, customers, inventory, invoices and profit reports. Each workshop is isolated twice, by the app and by PostgreSQL row-level security. [Case study](app:safari/dofixo) · [dofixo.ir](https://dofixo.ir)",
      },
      { type: "h2", text: "Finora" },
      {
        type: "p",
        text: "A household finance manager you host yourself with one docker compose up. Balances come from transactions, never typed in. [Case study](app:safari/finora) · [Source](https://github.com/Rezaabdollahi7/Finora)",
      },
      { type: "h2", text: "YouTube Learner" },
      {
        type: "p",
        text: "Paste an English YouTube link and get a Persian study workspace: summary, chapters, vocabulary, the transcript and a chat tutor that cites timestamps. [Case study](app:safari/youtube-learner) · [Source](https://github.com/Rezaabdollahi7/Youtube-Learner)",
      },
      { type: "h2", text: "NextApps" },
      {
        type: "p",
        text: "The digital product studio I founded — website currently launching soon. [Case study](app:safari/nextapps)",
      },
      { type: "h2", text: "everything else" },
      {
        type: "p",
        text: "[See all projects](app:safari).",
      },
    ],
  },
  {
    id: "stack",
    title: "stack & tools",
    emoji: "🧰",
    date: "Dec 2026",
    blocks: [
      { type: "h1", text: "stack & tools" },
      ...skills.map((group) => ({
        type: "row",
        label: group.category,
        text: group.items.join(", "),
      })),
      {
        type: "p",
        text: "Want the interactive version? Open the [Terminal](app:terminal) and type help.",
      },
    ],
  },
  {
    id: "facts",
    title: "fun facts",
    emoji: "⌨️",
    date: "Sep 2026",
    blocks: [
      { type: "h1", text: "fun facts" },
      { type: "ul", items: funFacts },
    ],
  },
  {
    id: "roadmap",
    title: "portfolio roadmap",
    emoji: "🗺️",
    date: "Dec 2026",
    blocks: [
      { type: "h1", text: "portfolio roadmap" },
      {
        type: "todo",
        items: [
          { text: "macOS desktop with draggable windows", done: true },
          { text: "Projects in Safari, screenshots in Photos", done: true },
          { text: "Spotlight search and an interactive terminal", done: true },
          { text: "iOS home screen on phones", done: true },
          { text: "Persian (RTL) version of this site", done: true },
          { text: "Contact form, live GitHub activity", done: true },
          { text: "Mission Control, window tiling and shortcuts", done: true },
          { text: "First-visit Welcome window with clear CTAs", done: true },
          { text: "Experience section and ATS-ready resume PDFs", done: true },
          { text: "New flagship project slot", done: false },
          { text: "More color themes", done: false },
        ],
      },
    ],
  },
];

// ── Persian ────────────────────────────────────────────────────────────────

const localizedExperienceFa = experience.map((e) => ({ ...e, ...experienceFa[e.id] }));

export const notesFa = [
  {
    id: "about",
    title: "درباره من",
    emoji: "👋",
    pinned: true,
    date: "آذر ۱۴۰۵",
    blocks: [
      { type: "h1", text: `سلام، من ${profileFa.firstName} هستم` },
      { type: "p", text: profileFa.headline },
      { type: "p", text: profileFa.location },
      { type: "p", text: profileFa.summary[0] },
      { type: "p", text: profileFa.summary[1] },
      { type: "h2", text: "جریان کاری تقویت‌شده با هوش مصنوعی" },
      { type: "p", text: profileFa.aiWorkflow },
      { type: "h2", text: "تجربه کاری" },
      { type: "ul", items: formatExpItems(localizedExperienceFa) },
      { type: "h2", text: "در حال ساخت و یادگیری" },
      { type: "ul", items: profileFa.focus },
      { type: "p", text: `تکنولوژی‌ها: ${profile.stack.join(" · ")}` },
      { type: "h2", text: "کارهای منتخب" },
      {
        type: "ul",
        items: [
          "[دوفیکسو](app:safari/dofixo) را اداره می‌کنم — SaaS فعال و چندمستاجره با بیش از ۱۰۰ کاربر.",
          "[یوتیوب‌لرنر](app:safari/youtube-learner) را ساختم؛ ابزاری فارسی‌محور برای یادگیری از ویدیوهای انگلیسی یوتیوب با کمک هوش مصنوعی.",
          "[Finora](app:safari/finora) را می‌سازم؛ برنامه متن‌باز مدیریت مالی که روی سرور خودتان اجرا می‌شود.",
          "با مشارکت تیمی (همراه با omid-baghery) یک [داشبورد ارزیابی امنیتی چندمستاجره](app:safari/assessment) با NestJS و Next.js ساختیم.",
          "بنیان‌گذار [NextApps](app:safari/nextapps) هستم؛ استودیوی کوچک محصولات دیجیتال (در حال راه‌اندازی).",
        ],
      },
      { type: "h2", text: "زبان‌ها" },
      { type: "p", text: formatLangs(languagesFa) },
      { type: "p", text: profileFa.motto },
      { type: "h2", text: "جاهای دیگر" },
      {
        type: "ul",
        items: [
          "[گیت‌هاب](https://github.com/Rezaabdollahi7)",
          "[لینکدین](https://www.linkedin.com/in/rezaabdollahi7/)",
          "[تلگرام](https://t.me/rezaabdollahi7)",
          `[${profile.email}](mailto:${profile.email})`,
        ],
      },
      {
        type: "p",
        text: `${profileFa.availability}. ${profileFa.remoteNote}. [برایم پیام بفرستید](app:mail) یا [رزومه‌ام را بخوانید](app:resume).`,
      },
    ],
  },
  {
    id: "building",
    title: "چه می‌سازم",
    emoji: "🛠️",
    pinned: true,
    date: "آذر ۱۴۰۵",
    blocks: [
      { type: "h1", text: "چه می‌سازم" },
      {
        type: "p",
        text: "بیشتر کارهای اخیرم نرم‌افزارهای فارسی‌محور است: از اول راست‌به‌چپ، با تاریخ شمسی و اعداد فارسی. نه ترجمه برنامه‌های خارجی.",
      },
      { type: "h2", text: "دوفیکسو" },
      {
        type: "p",
        text: "تعمیرگاه‌ها کل کارشان را با آن انجام می‌دهند: پذیرش دستگاه، وضعیت تعمیر، مشتریان، انبار، فاکتورها و گزارش سود. هر تعمیرگاه دو بار ایزوله می‌شود: یک بار در خود برنامه و یک بار با Row-Level Security در PostgreSQL. [مطالعه موردی](app:safari/dofixo) · [dofixo.ir](https://dofixo.ir)",
      },
      { type: "h2", text: "Finora" },
      {
        type: "p",
        text: "برنامه مدیریت مالی خانواده که با یک docker compose up روی سرور خودتان بالا می‌آید. موجودی‌ها از روی تراکنش‌ها محاسبه می‌شوند، نه دستی. [مطالعه موردی](app:safari/finora) · [سورس کد](https://github.com/Rezaabdollahi7/Finora)",
      },
      { type: "h2", text: "یوتیوب‌لرنر" },
      {
        type: "p",
        text: "لینک یک ویدیوی انگلیسی یوتیوب را بدهید و یک فضای مطالعه فارسی بگیرید: خلاصه، فصل‌ها، واژه‌ها، متن کامل و دستیاری که با زمان دقیق جواب می‌دهد. [مطالعه موردی](app:safari/youtube-learner) · [سورس کد](https://github.com/Rezaabdollahi7/Youtube-Learner)",
      },
      { type: "h2", text: "NextApps" },
      {
        type: "p",
        text: "استودیوی محصولات دیجیتالی که بنیان گذاشتم؛ وب‌سایت آن در حال راه‌اندازی است. [مطالعه موردی](app:safari/nextapps)",
      },
      { type: "h2", text: "بقیه کارها" },
      {
        type: "p",
        text: "[همه پروژه‌ها را ببینید](app:safari).",
      },
    ],
  },
  {
    id: "stack",
    title: "ابزارها و تکنولوژی‌ها",
    emoji: "🧰",
    date: "آذر ۱۴۰۵",
    blocks: [
      { type: "h1", text: "ابزارها و تکنولوژی‌ها" },
      ...skills.map((group) => ({
        type: "row",
        label: skillCategoriesFa[group.category] ?? group.category,
        text: group.items.join("، "),
      })),
      {
        type: "p",
        text: "نسخه تعاملی‌اش را می‌خواهید؟ [ترمینال](app:terminal) را باز کنید و help را بزنید.",
      },
    ],
  },
  {
    id: "facts",
    title: "چند واقعیت جالب",
    emoji: "⌨️",
    date: "شهریور ۱۴۰۵",
    blocks: [
      { type: "h1", text: "چند واقعیت جالب" },
      { type: "ul", items: funFactsFa },
    ],
  },
  {
    id: "roadmap",
    title: "نقشه راه پورتفولیو",
    emoji: "🗺️",
    date: "آذر ۱۴۰۵",
    blocks: [
      { type: "h1", text: "نقشه راه پورتفولیو" },
      {
        type: "todo",
        items: [
          { text: "دسکتاپ macOS با پنجره‌های قابل جابه‌جایی", done: true },
          { text: "پروژه‌ها در سافاری و تصاویر در عکس‌ها", done: true },
          { text: "جستجوی Spotlight و ترمینال تعاملی", done: true },
          { text: "صفحه اصلی شبیه iOS روی گوشی", done: true },
          { text: "نسخه فارسی (راست‌به‌چپ) این سایت", done: true },
          { text: "فرم تماس و فعالیت زنده گیت‌هاب", done: true },
          { text: "Mission Control، چیدمان پنجره‌ها و میان‌برها", done: true },
          { text: "پنجره خوشامدگویی بازدید اول با دکمه‌های اقدام اصلی", done: true },
          { text: "بخش تجربه کاری و رزومه‌های PDF مناسب ATS", done: true },
          { text: "جایگاه پروژه شاخص جدید", done: false },
          { text: "پوسته‌های رنگی بیشتر", done: false },
        ],
      },
    ],
  },
];
