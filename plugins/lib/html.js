// The shell shared by every static page (About, Projects, Blog, Contact): head tags,
// structured data, header, footer and one small stylesheet. These pages are
// plain HTML so search engines can read them without running the desktop app.

export const SITE = "https://srezadev.ir";
export const LANGS = ["en", "fa"];
export const other = (lang) => (lang === "fa" ? "en" : "fa");
export const base = (lang) => (lang === "fa" ? "/fa" : "");

export const escapeHtml = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const digits = (n, lang) =>
  lang === "fa" ? String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(n);

export const formatDate = (iso, lang) =>
  new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));

export const abs = (path) => (path.startsWith("http") ? path : SITE + path);

// ── Who the site is about ─────────────────────────────────────────────────

export const AUTHOR = { en: "Reza Abdollahi", fa: "رضا عبداللهی" };
export const PERSON_ID = `${SITE}/#person`;
export const WEBSITE_ID = `${SITE}/#website`;

// Every spelling people might search for. The Persian surname is often
// written with one lam (عبدالهی), so both are listed.
const ALTERNATE_NAMES = [
  "رضا عبداللهی",
  "Seyed Reza Abdollahi",
  "سید رضا عبداللهی",
  "سیدرضا عبداللهی",
  "رضا عبدالهی",
  "Reza Abdolahi",
  "Rezaabdollahi7",
];

export const personLd = (profile, socials, lang = "en") => ({
  "@type": "Person",
  "@id": PERSON_ID,
  name: AUTHOR[lang],
  alternateName: ALTERNATE_NAMES.filter((n) => n !== AUTHOR[lang]).concat(lang === "fa" ? [AUTHOR.en] : []),
  givenName: lang === "fa" ? "رضا" : "Reza",
  familyName: lang === "fa" ? "عبداللهی" : "Abdollahi",
  jobTitle: lang === "fa" ? "مهندس نرم‌افزار فول‌استک" : "Full-Stack Software Engineer",
  description:
    lang === "fa"
      ? "مهندس نرم‌افزار فول‌استک در تهران — توسعه محصول با کمک هوش مصنوعی و SaaS فارسی‌محور."
      : "Full-Stack Software Engineer in Tehran, Iran — AI-augmented product development and Persian-first SaaS.",
  url: `${SITE}${base(lang)}/`,
  image: `${SITE}${profile.photo}`,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: lang === "fa" ? "تهران" : "Tehran", addressCountry: "IR" },
  nationality: { "@type": "Country", name: "Iran" },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Azerbaijan Shahid Madani University",
    alternateName: ["Azarbaijan Shahid Madani University", "دانشگاه شهید مدنی آذربایجان"],
  },
  worksFor: { "@type": "Organization", "@id": `${SITE}/#nextapps`, name: "NextApps" },
  knowsAbout: [
    "Full-stack software engineering",
    "AI-augmented product development",
    "Persian-first SaaS",
    "Multi-tenant architecture",
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "NestJS",
    "PostgreSQL",
    "Prisma",
    "Row-Level Security",
    "Docker",
  ],
  sameAs: socials.filter((s) => s.href.startsWith("https://")).map((s) => s.href),
});

export const organizationLd = () => ({
  "@type": "Organization",
  "@id": `${SITE}/#nextapps`,
  name: "NextApps",
  description: "Digital product studio (launching soon).",
  founder: { "@id": PERSON_ID },
});

export const websiteLd = (lang = "en") => ({
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE}/`,
  name: AUTHOR[lang],
  alternateName: [lang === "fa" ? AUTHOR.en : AUTHOR.fa, "srezadev"],
  inLanguage: ["en", "fa"],
  publisher: { "@id": PERSON_ID },
});

export const breadcrumbLd = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: abs(path),
  })),
});

export const jsonLd = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;

// ── Labels ────────────────────────────────────────────────────────────────

export const NAV = {
  en: {
    about: "About",
    projects: "Projects",
    blog: "Blog",
    resume: "Resume",
    contact: "Contact",
    desktop: "Open the desktop",
    switch: "فارسی",
    rss: "RSS",
    skip: "Skip to content",
  },
  fa: {
    about: "درباره من",
    projects: "پروژه‌ها",
    blog: "وبلاگ",
    resume: "رزومه",
    contact: "تماس",
    desktop: "باز کردن دسکتاپ",
    switch: "English",
    rss: "RSS",
    skip: "رفتن به محتوا",
  },
};

// ── Shell ─────────────────────────────────────────────────────────────────

export const STYLE = `
:root{color-scheme:light dark;--bg:#fbfbfd;--surface:#fff;--text:#1d1d1f;--text-2:#45454b;--text-3:#595962;--line:rgb(0 0 0/.1);--accent:#0a6cff;--accent-text:#0056d6;--code:#f2f2f6;--green:#137336}
@media (prefers-color-scheme:dark){:root{--bg:#141417;--surface:#1c1c20;--text:#f2f2f5;--text-2:#c8c8cf;--text-3:#a4a4ae;--line:rgb(255 255 255/.12);--accent:#4a9bff;--accent-text:#74b2ff;--code:#232328;--green:#3ccf6a}}
@font-face{font-family:Dana;src:url(/fonts/dana-regular.woff2) format("woff2");font-weight:100 449;font-display:swap}
@font-face{font-family:Dana;src:url(/fonts/dana-medium.woff2) format("woff2");font-weight:450 900;font-display:swap}
@font-face{font-family:Rokh;src:url(/fonts/rokh-bold.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,Dana,sans-serif}
[lang=fa] body,body [lang=fa]{font-family:Dana,Tahoma,system-ui,sans-serif;line-height:1.9}
a{color:var(--accent-text);text-decoration:none}a:hover{text-decoration:underline}
a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px}
img{max-width:100%;height:auto}
.skip{position:absolute;inset-block-start:-100px;inset-inline-start:16px;z-index:10;background:var(--accent);color:#fff;padding:8px 14px;border-radius:8px;font-size:14px;font-weight:600}
.skip:focus{inset-block-start:12px}
.bar{max-width:960px;margin:0 auto;padding:20px 24px 0;display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:space-between;font-size:15px}
.bar nav{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}
.bar nav a{color:var(--text-2)}.bar nav a[aria-current]{color:var(--text);font-weight:600}
.bar nav a.nav-subtle{color:var(--text-3);font-size:14px;opacity:0.88}
.brand{display:flex;align-items:center;gap:10px;font-weight:650;color:var(--text)}
.brand img{width:32px;height:32px;border-radius:50%}
main{max-width:960px;margin:0 auto;padding:44px 24px 64px}
main.narrow{max-width:760px}
h1,h2,h3{line-height:1.25;letter-spacing:-.02em;text-wrap:balance;color:var(--text)}
[lang=fa] h1,[lang=fa] h2,[lang=fa] h3{font-family:Rokh,Dana,Tahoma,sans-serif;letter-spacing:normal}
h1{font-size:clamp(32px,6vw,48px);margin:8px 0 14px}
h2{font-size:24px;margin:48px 0 14px}
.meta{display:flex;flex-wrap:wrap;gap:6px 14px;color:var(--text-3);font-size:14px;margin:0}
.lede{font-size:19px;color:var(--text-2);margin:0 0 24px;max-width:64ch}
.subtitle{font-size:17px;color:var(--text-2);margin:4px 0 0;font-weight:500}
.proof-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:28px 0 0;padding:0;list-style:none}
.proof-strip li{padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.proof-strip strong{display:block;font-size:17px;color:var(--text)}
.proof-strip span{display:block;font-size:13px;color:var(--text-3);margin-top:2px}
.workflow{padding:14px 18px;border-inline-start:3px solid var(--accent);background:var(--code);border-radius:8px;color:var(--text-2);font-size:15px;margin:18px 0 0}
.exp-item{padding:18px 0;border-top:1px solid var(--line)}
.exp-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 16px;align-items:baseline}
.exp-head h3{margin:0;font-size:19px}
.exp-head .meta{font-size:14px}
.exp-item p{margin:6px 0 8px;color:var(--text-2)}
.exp-item ul{margin:6px 0 0;padding-inline-start:20px;color:var(--text-2)}
.tags{display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:16px 0 0;list-style:none}
.tags li{font-size:13px;padding:2px 10px;border-radius:99px;border:1px solid var(--line);color:var(--text-2)}
.cover{display:block;width:100%;height:auto;border-radius:14px;border:1px solid var(--line);margin:8px 0 32px}
.prose{color:var(--text-2)}
.prose p{max-width:68ch}
.prose h2{font-size:26px;margin:44px 0 12px}
.prose h3{font-size:20px;margin:32px 0 10px}
.prose img{border-radius:12px;border:1px solid var(--line)}
.prose figure{margin:28px 0}.prose figcaption{font-size:14px;color:var(--text-3);text-align:center;margin-top:8px}
.prose blockquote{margin:24px 0;padding:2px 20px;border-inline-start:3px solid var(--accent);color:var(--text-2)}
.prose code{font:0.88em ui-monospace,"SF Mono",Menlo,Consolas,monospace;background:var(--code);padding:2px 6px;border-radius:6px}
.prose pre{background:var(--code);padding:16px 18px;border-radius:12px;overflow:auto;line-height:1.55;text-align:left}
.prose pre code{background:none;padding:0;font-size:14px}
.prose hr{border:0;border-top:1px solid var(--line);margin:40px 0}
.table-wrap{overflow-x:auto;margin:24px 0}
.prose table{border-collapse:collapse;width:100%;font-size:15px}
.prose th,.prose td{border-bottom:1px solid var(--line);padding:8px 10px;text-align:start}
.list{list-style:none;padding:0;margin:24px 0 0}
.list li{padding:22px 0;border-top:1px solid var(--line)}
.list h3{font-size:21px;margin:4px 0 6px}
.list h3 a{color:var(--text)}
.list p{margin:0;color:var(--text-2)}
.badge{font-size:12px;padding:2px 8px;border-radius:6px;background:var(--code);color:var(--text-2);font-weight:500}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0 0}
.btn{display:inline-flex;align-items:center;gap:6px;padding:9px 16px;border-radius:10px;font-size:15px;font-weight:600;background:var(--code);color:var(--text)}
.btn.primary{background:var(--accent);color:#fff}
.btn:hover{text-decoration:none;filter:brightness(1.05)}
.hero{display:flex;gap:28px;align-items:center;flex-wrap:wrap}
.hero img{width:132px;height:132px;border-radius:50%;border:1px solid var(--line)}
.hero h1{margin:0 0 6px}
.hero .lede{margin:0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:26px 22px;list-style:none;padding:0;margin:24px 0 0}
.card a{display:block;color:inherit}
.card a:hover{text-decoration:none}
.card img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:12px;border:1px solid var(--line);background:var(--code)}
.card h3{font-size:19px;margin:12px 0 2px}
.card a:hover h3{color:var(--accent-text)}
.card p{margin:0;font-size:15px;color:var(--text-2)}
.card .meta{margin-top:6px;font-size:13px}
.facts{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px 24px;margin:0;padding:18px 0;border-block:1px solid var(--line)}
.facts dt{font-size:13px;color:var(--text-3)}.facts dd{margin:0;font-weight:550;font-size:15px}
.features{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px 26px;margin:0}
.features dt{font-weight:650;color:var(--text)}.features dd{margin:4px 0 0;color:var(--text-2);font-size:16px}
.bullets{padding-inline-start:22px;color:var(--text-2)}.bullets li+li{margin-top:8px}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:22px;margin:0}
.shots figure{margin:0}.shots img{display:block;width:100%;border-radius:12px;border:1px solid var(--line)}
.shots figcaption{font-size:14px;color:var(--text-3);margin-top:6px}
.skills{margin:0;display:grid;gap:10px}
.skills div{display:grid;grid-template-columns:160px 1fr;gap:12px}
.skills dt{color:var(--text-3);font-size:15px}.skills dd{margin:0;color:var(--text-2)}
.testimonials{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;margin:0;padding:0;list-style:none}
.testimonials blockquote{margin:0;padding:18px 20px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.testimonials footer{margin-top:10px;font-size:14px;color:var(--text-3)}
.contact-card{padding:22px;border:1px solid var(--line);border-radius:14px;background:var(--surface);margin-top:20px}
.contact-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px 24px;margin:0}
.contact-grid dt{font-size:13px;color:var(--text-3)}
.contact-grid dd{margin:2px 0 0;font-weight:550;word-break:break-word}
.next{display:block;margin-top:52px;padding-top:24px;border-top:1px solid var(--line);color:var(--text)}
.next span{display:block;font-size:14px;color:var(--text-3)}
.next strong{font-size:26px}
.foot{max-width:960px;margin:0 auto;padding:28px 24px 48px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:10px 22px;font-size:15px;color:var(--text-3)}
.foot nav{display:flex;flex-wrap:wrap;gap:8px 18px}
@media (max-width:560px){.skills div{grid-template-columns:1fr;gap:0}.hero img{width:96px;height:96px}}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
`;

export const page = ({ lang, title, description, path, alternates = {}, image, type = "website", head = "", body }) => {
  const dir = lang === "fa" ? "rtl" : "ltr";
  const url = SITE + path;
  const og = image ? abs(image) : `${SITE}/og-image.png`;
  const alt = Object.entries(alternates)
    .map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${p}">`)
    .concat(alternates.en ? [`<link rel="alternate" hreflang="x-default" href="${SITE}${alternates.en}">`] : [])
    .join("\n    ");
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="author" content="${AUTHOR[lang]}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="theme-color" content="#fbfbfd" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#141417" media="(prefers-color-scheme: dark)">
    <link rel="canonical" href="${url}">
    ${alt}
    <link rel="alternate" type="application/rss+xml" title="${lang === "fa" ? "وبلاگ رضا عبداللهی" : "Reza Abdollahi · Blog"}" href="${SITE}${base(lang)}/blog/rss.xml">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <meta property="og:type" content="${type}">
    <meta property="og:site_name" content="${AUTHOR[lang]}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:locale" content="${lang === "fa" ? "fa_IR" : "en_US"}">
    <meta property="og:locale:alternate" content="${lang === "fa" ? "en_US" : "fa_IR"}">
    <meta property="og:image" content="${og}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${og}">
    ${head}
    <style>${STYLE.trim()}</style>
  </head>
  <body>
    <a class="skip" href="#main-content">${NAV[lang].skip}</a>
${body}
  </body>
</html>
`;
};

// active: "about" | "projects" | "blog" | "contact"; otherHref: this page in the other language.
// Nav order per spec: About · Projects · Blog · Resume · Contact.
// Blog is visually de-emphasised while it has fewer than 3 published posts.
export const siteHeader = (lang, { active, otherHref, appHash = "", subtleBlog = true } = {}) => {
  const t = NAV[lang];
  const link = (id, href, extraClass = "") =>
    `<a href="${href}"${extraClass ? ` class="${extraClass}"` : ""}${active === id ? ' aria-current="page"' : ""}>${t[id]}</a>`;
  const resumeHref = lang === "fa" ? "/files/reza-abdollahi-resume-fa.pdf" : "/files/reza-abdollahi-resume.pdf";
  const ol = other(lang);
  return `    <header class="bar">
      <a class="brand" href="${base(lang)}/${appHash}"><img src="/images/profile/reza-128.webp" alt="" width="32" height="32">${AUTHOR[lang]}</a>
      <nav aria-label="${lang === "fa" ? "منوی اصلی" : "Main"}">
        ${link("about", `${base(lang)}/about/`)}
        ${link("projects", `${base(lang)}/projects/`)}
        ${link("blog", `${base(lang)}/blog/`, subtleBlog && active !== "blog" ? "nav-subtle" : "")}
        <a href="${resumeHref}">${t.resume}</a>
        ${link("contact", `${base(lang)}/contact/`)}
        ${otherHref ? `<a href="${otherHref}" lang="${ol}" hreflang="${ol}">${t.switch}</a>` : ""}
      </nav>
    </header>`;
};

export const siteFooter = (lang, profile, socials, appHash = "") => {
  const t = NAV[lang];
  return `    <footer class="foot">
      <span>© ${digits(new Date().getUTCFullYear(), lang)} ${AUTHOR[lang]}</span>
      <nav aria-label="${lang === "fa" ? "پیوندها" : "Links"}">
        <a href="${base(lang)}/${appHash}">${t.desktop}</a>
        ${socials
          .filter((s) => s.href.startsWith("https://"))
          .map((s) => `<a href="${s.href}" rel="me noopener" target="_blank">${s.label}</a>`)
          .join("\n        ")}
        <a href="mailto:${profile.email}">${lang === "fa" ? "ایمیل" : "Email"}</a>
        <a href="${base(lang)}/blog/rss.xml">${t.rss}</a>
      </nav>
    </footer>`;
};
