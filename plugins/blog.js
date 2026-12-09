// The blog: Markdown files in blog/posts/ become
//   • two virtual modules the site imports (the post list, and the rendered
//     posts for the Blog app and the Terminal), and
//   • real, crawlable pages at build time: /blog/, /blog/<slug>/, the same
//     under /fa/, an RSS feed per language and the blog URLs in sitemap.xml.
//
// A post is blog/posts/<slug>.<lang>.md (lang = en or fa) with front matter:
//   title (required), date (required, YYYY-MM-DD), summary, tags, cover,
//   coverAlt, updated, draft. Writing both <slug>.en.md and <slug>.fa.md
//   makes one post in two languages. See blog/README.md.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { Marked } from "marked";
import { parse as parseYaml } from "yaml";

const SITE = "https://srezadev.ir";
const LANGS = ["en", "fa"];
const LIST_ID = "virtual:blog";
const CONTENT_ID = "virtual:blog/content";
const resolved = (id) => `\0${id}`;

const AUTHOR = { en: "Reza Abdollahi", fa: "رضا عبداللهی" };
const BLOG_NAME = { en: "Reza Abdollahi · Blog", fa: "وبلاگ رضا عبداللهی" };
const BLOG_DESCRIPTION = {
  en: "Notes on building software: full-stack engineering, Persian-first products and what I learn along the way.",
  fa: "یادداشت‌هایی درباره ساختن نرم‌افزار: توسعه فول‌استک، محصولات فارسی‌محور و چیزهایی که در مسیر یاد می‌گیرم.",
};

// ── Markdown ──────────────────────────────────────────────────────────────

const escapeHtml = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const stripTags = (html) => html.replace(/<[^>]+>/g, "");

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/&[a-z]+;/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "section";

const isExternal = (href) => /^https?:\/\//.test(href) && !href.startsWith(SITE);

const createMarked = () => {
  const seen = new Map();
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const base = slugify(stripTags(inner));
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        const id = n ? `${base}-${n}` : base;
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const t = title ? ` title="${escapeHtml(title)}"` : "";
        const ext = isExternal(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${escapeHtml(href)}"${t}${ext}>${inner}</a>`;
      },
      image({ href, title, text }) {
        const img = `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" loading="lazy" decoding="async">`;
        return title
          ? `<figure>${img}<figcaption>${escapeHtml(title)}</figcaption></figure>`
          : img;
      },
      code({ text, lang }) {
        const cls = lang ? ` class="language-${escapeHtml(lang.split(/\s/)[0])}"` : "";
        return `<pre dir="ltr"><code${cls}>${escapeHtml(text)}</code></pre>\n`;
      },
    },
  });
  return marked;
};

const renderMarkdown = (markdown) => {
  const html = createMarked().parse(markdown);
  // Wide tables scroll inside the column instead of the page.
  return html
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, "</table></div>");
};

// ── Reading posts ─────────────────────────────────────────────────────────

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const FILE_NAME = /^([a-z0-9][a-z0-9-]*)\.(en|fa)\.md$/;

const toIsoDate = (value, file, field) => {
  if (value === undefined || value === null || value === "") return null;
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    throw new Error(`[blog] ${file}: "${field}" must be a date like 2026-12-09`);
  }
  return date.toISOString().slice(0, 10);
};

const countWords = (text) => (text.match(/[\p{L}\p{N}]+/gu) ?? []).length;

const readPost = (dir, name) => {
  const match = FILE_NAME.exec(name);
  if (!match) {
    throw new Error(
      `[blog] ${name}: post files are named <slug>.<lang>.md, for example my-first-post.fa.md (lowercase letters, digits and dashes; lang is en or fa)`,
    );
  }
  const [, slug, lang] = match;
  const source = readFileSync(join(dir, name), "utf8");
  const fm = FRONT_MATTER.exec(source);
  if (!fm) throw new Error(`[blog] ${name}: missing front matter (--- title: … date: … ---)`);
  const data = parseYaml(fm[1]) ?? {};
  const markdown = source.slice(fm[0].length).trim() + "\n";

  if (!data.title) throw new Error(`[blog] ${name}: "title" is required`);
  const date = toIsoDate(data.date, name, "date");
  if (!date) throw new Error(`[blog] ${name}: "date" is required (YYYY-MM-DD)`);

  const html = renderMarkdown(markdown);
  const text = stripTags(html);
  const words = countWords(text);
  const firstParagraph = /<p>([\s\S]*?)<\/p>/.exec(html)?.[1];
  const tags = [data.tags ?? []].flat().map(String).filter(Boolean);

  return {
    slug,
    lang,
    title: String(data.title),
    date,
    updated: toIsoDate(data.updated, name, "updated"),
    summary: String(data.summary ?? (firstParagraph ? stripTags(firstParagraph) : "")).trim(),
    tags,
    cover: data.cover ? String(data.cover) : null,
    coverAlt: data.coverAlt ? String(data.coverAlt) : "",
    draft: data.draft === true,
    words,
    minutes: Math.max(1, Math.round(words / (lang === "fa" ? 180 : 220))),
    html,
    markdown,
  };
};

// [{ slug, date, versions: { en?, fa? } }], newest first.
const loadPosts = (dir, { includeDrafts }) => {
  if (!existsSync(dir)) return [];
  const bySlug = new Map();
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".md") || name.startsWith("_") || name.startsWith(".")) continue;
    const post = readPost(dir, name);
    if (post.draft && !includeDrafts) continue;
    const entry = bySlug.get(post.slug) ?? { slug: post.slug, versions: {} };
    entry.versions[post.lang] = post;
    bySlug.set(post.slug, entry);
  }
  return [...bySlug.values()]
    .map((p) => ({
      ...p,
      date: Object.values(p.versions)
        .map((v) => v.date)
        .sort()[0],
    }))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
};

// ── URLs ──────────────────────────────────────────────────────────────────

const base = (lang) => (lang === "fa" ? "/fa" : "");
const indexPath = (lang) => `${base(lang)}/blog/`;
const postPath = (lang, slug) => `${base(lang)}/blog/${slug}/`;
const feedPath = (lang) => `${base(lang)}/blog/rss.xml`;
const appPath = (lang, slug) => `${lang === "fa" ? "/fa/" : "/"}#/blog${slug ? `/${slug}` : ""}`;

// The version to show for a language: its own, else the other one.
const pick = (post, lang) => post.versions[lang] ?? post.versions[lang === "fa" ? "en" : "fa"];

// ── Static pages ──────────────────────────────────────────────────────────

const formatDate = (iso, lang) =>
  new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));

const digits = (n, lang) =>
  lang === "fa" ? String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(n);

const L = {
  en: {
    minutes: (n) => `${n} min read`,
    all: "All posts",
    home: "Portfolio",
    openApp: "Open in the desktop",
    other: "فارسی",
    otherLabel: "Read in Persian",
    rss: "RSS",
    empty: "No posts yet.",
    updated: "Updated",
    lede: "Notes on building software, mostly full-stack engineering and Persian-first products.",
    title: "Blog",
    posts: (n) => `${n} ${n === 1 ? "post" : "posts"}`,
    langBadge: { fa: "فارسی", en: "English" },
  },
  fa: {
    minutes: (n) => `${digits(n, "fa")} دقیقه مطالعه`,
    all: "همه نوشته‌ها",
    home: "پورتفولیو",
    openApp: "باز کردن در دسکتاپ",
    other: "English",
    otherLabel: "Read in English",
    rss: "RSS",
    empty: "هنوز نوشته‌ای منتشر نشده.",
    updated: "به‌روزرسانی",
    lede: "یادداشت‌هایی درباره ساختن نرم‌افزار، بیشتر توسعه فول‌استک و محصولات فارسی‌محور.",
    title: "وبلاگ",
    posts: (n) => `${digits(n, "fa")} نوشته`,
    langBadge: { fa: "فارسی", en: "English" },
  },
};

const STYLE = `
:root{color-scheme:light dark;--bg:#fbfbfd;--surface:#fff;--text:#1d1d1f;--text-2:#45454b;--text-3:#6e6e76;--line:rgb(0 0 0/.09);--accent:#0a6cff;--code:#f4f4f7}
@media (prefers-color-scheme:dark){:root{--bg:#141417;--surface:#1c1c20;--text:#f2f2f5;--text-2:#c8c8cf;--text-3:#9a9aa3;--line:rgb(255 255 255/.1);--accent:#4a9bff;--code:#232328}}
@font-face{font-family:Dana;src:url(/fonts/dana-regular.woff2) format("woff2");font-weight:100 449;font-display:swap}
@font-face{font-family:Dana;src:url(/fonts/dana-medium.woff2) format("woff2");font-weight:450 900;font-display:swap}
@font-face{font-family:Rokh;src:url(/fonts/rokh-bold.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,Dana,sans-serif}
[lang=fa] body,body [lang=fa]{font-family:Dana,Tahoma,system-ui,sans-serif;line-height:1.9}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
.bar{max-width:760px;margin:0 auto;padding:22px 24px 0;display:flex;gap:16px;align-items:center;justify-content:space-between;font-size:14px}
.bar nav{display:flex;gap:16px}
.brand{font-weight:600;color:var(--text)}
main{max-width:760px;margin:0 auto;padding:40px 24px 72px}
h1,h2,h3{line-height:1.25;letter-spacing:-.02em;text-wrap:balance}
[lang=fa] h1,[lang=fa] h2,[lang=fa] h3{font-family:Rokh,Dana,Tahoma,sans-serif;letter-spacing:normal}
h1{font-size:clamp(32px,6vw,46px);margin:8px 0 14px}
.meta{display:flex;flex-wrap:wrap;gap:6px 14px;color:var(--text-3);font-size:14px}
.lede{font-size:19px;color:var(--text-2);margin:0 0 28px}
.tags{display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:20px 0 0;list-style:none}
.tags li{font-size:13px;padding:2px 10px;border-radius:99px;border:1px solid var(--line);color:var(--text-2)}
.cover{display:block;width:100%;height:auto;border-radius:14px;border:1px solid var(--line);margin:8px 0 32px}
.prose{color:var(--text-2)}
.prose h2{font-size:26px;margin:44px 0 12px;color:var(--text)}
.prose h3{font-size:20px;margin:32px 0 10px;color:var(--text)}
.prose img{max-width:100%;height:auto;border-radius:12px;border:1px solid var(--line)}
.prose figure{margin:28px 0}.prose figcaption{font-size:14px;color:var(--text-3);text-align:center;margin-top:8px}
.prose blockquote{margin:24px 0;padding:2px 20px;border-inline-start:3px solid var(--accent);color:var(--text-2)}
.prose code{font:0.88em ui-monospace,"SF Mono",Menlo,Consolas,monospace;background:var(--code);padding:2px 6px;border-radius:6px}
.prose pre{background:var(--code);padding:16px 18px;border-radius:12px;overflow:auto;line-height:1.55;text-align:left}
.prose pre code{background:none;padding:0;font-size:14px}
.prose hr{border:0;border-top:1px solid var(--line);margin:40px 0}
.table-wrap{overflow-x:auto;margin:24px 0}
.prose table{border-collapse:collapse;width:100%;font-size:15px}
.prose th,.prose td{border-bottom:1px solid var(--line);padding:8px 10px;text-align:start}
.foot{margin-top:56px;padding-top:24px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:12px 24px;font-size:15px}
.list{list-style:none;padding:0;margin:36px 0 0}
.list li{padding:22px 0;border-top:1px solid var(--line)}
.list h2{font-size:22px;margin:4px 0 6px}
.list h2 a{color:var(--text)}
.list p{margin:0;color:var(--text-2)}
.badge{font-size:12px;padding:1px 8px;border-radius:6px;background:var(--code);color:var(--text-2)}
`;

const page = ({ lang, title, description, path, alternates = {}, image, type = "website", head = "", body }) => {
  const dir = lang === "fa" ? "rtl" : "ltr";
  const url = SITE + path;
  const og = image ? (image.startsWith("http") ? image : SITE + image) : `${SITE}/og-image.png`;
  const alt = Object.entries(alternates)
    .map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${p}">`)
    .join("\n    ");
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="author" content="${AUTHOR[lang]}">
    <link rel="canonical" href="${url}">
    ${alt}
    <link rel="alternate" type="application/rss+xml" title="${escapeHtml(BLOG_NAME[lang])}" href="${SITE}${feedPath(lang)}">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <meta property="og:type" content="${type}">
    <meta property="og:site_name" content="${AUTHOR[lang]}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:locale" content="${lang === "fa" ? "fa_IR" : "en_US"}">
    <meta property="og:image" content="${og}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${og}">
    ${head}
    <style>${STYLE.trim()}</style>
  </head>
  <body>
${body}
  </body>
</html>
`;
};

const topBar = (lang, otherHref) => {
  const t = L[lang];
  return `    <header class="bar">
      <a class="brand" href="${base(lang)}/">${AUTHOR[lang]}</a>
      <nav>
        <a href="${indexPath(lang)}">${t.title}</a>
        ${otherHref ? `<a href="${otherHref}" lang="${lang === "fa" ? "en" : "fa"}" hreflang="${lang === "fa" ? "en" : "fa"}">${t.other}</a>` : ""}
      </nav>
    </header>`;
};

const renderPostPage = (post, lang) => {
  const v = post.versions[lang];
  const t = L[lang];
  const otherLang = lang === "fa" ? "en" : "fa";
  const other = post.versions[otherLang];
  const path = postPath(lang, post.slug);
  const alternates = Object.fromEntries(
    Object.keys(post.versions).map((l) => [l, postPath(l, post.slug)]),
  );
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: v.title,
    description: v.summary,
    datePublished: v.date,
    dateModified: v.updated ?? v.date,
    inLanguage: lang,
    url: SITE + path,
    image: v.cover ? SITE + v.cover : undefined,
    keywords: v.tags.join(", ") || undefined,
    author: { "@type": "Person", name: AUTHOR[lang], url: SITE },
  };
  const body = `${topBar(lang, other ? postPath(otherLang, post.slug) : null)}
    <main>
      <article>
        <p class="meta">
          <time datetime="${v.date}">${formatDate(v.date, lang)}</time>
          <span>${t.minutes(v.minutes)}</span>
          ${v.updated ? `<span>${t.updated}: <time datetime="${v.updated}">${formatDate(v.updated, lang)}</time></span>` : ""}
        </p>
        <h1>${escapeHtml(v.title)}</h1>
        ${v.summary ? `<p class="lede">${escapeHtml(v.summary)}</p>` : ""}
        ${v.cover ? `<img class="cover" src="${escapeHtml(v.cover)}" alt="${escapeHtml(v.coverAlt)}" width="1600" height="900">` : ""}
        <div class="prose">
${v.html}
        </div>
        ${v.tags.length ? `<ul class="tags">${v.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("")}</ul>` : ""}
      </article>
      <footer class="foot">
        <a href="${indexPath(lang)}">← ${t.all}</a>
        <a href="${appPath(lang, post.slug)}">${t.openApp}</a>
        ${other ? `<a href="${postPath(otherLang, post.slug)}" lang="${otherLang}">${t.otherLabel}</a>` : ""}
        <a href="${feedPath(lang)}">${t.rss}</a>
      </footer>
    </main>`;
  return page({
    lang,
    title: `${v.title} · ${AUTHOR[lang]}`,
    description: v.summary || BLOG_DESCRIPTION[lang],
    path,
    alternates,
    image: v.cover,
    type: "article",
    head: `<meta property="article:published_time" content="${v.date}">
    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
    body,
  });
};

const renderIndexPage = (posts, lang) => {
  const t = L[lang];
  const otherLang = lang === "fa" ? "en" : "fa";
  const items = posts
    .map((post) => {
      const v = pick(post, lang);
      const href = postPath(v.lang, post.slug);
      const badge = v.lang !== lang ? ` <span class="badge" lang="${v.lang}">${t.langBadge[v.lang]}</span>` : "";
      return `        <li lang="${v.lang}" dir="${v.lang === "fa" ? "rtl" : "ltr"}">
          <p class="meta"><time datetime="${v.date}">${formatDate(v.date, lang)}</time><span>${t.minutes(v.minutes)}</span>${badge}</p>
          <h2><a href="${href}">${escapeHtml(v.title)}</a></h2>
          ${v.summary ? `<p>${escapeHtml(v.summary)}</p>` : ""}
        </li>`;
    })
    .join("\n");
  const body = `${topBar(lang, indexPath(otherLang))}
    <main>
      <p class="meta">${t.posts(posts.length)} · <a href="${feedPath(lang)}">${t.rss}</a></p>
      <h1>${t.title}</h1>
      <p class="lede">${t.lede}</p>
      ${posts.length ? `<ul class="list">\n${items}\n      </ul>` : `<p>${t.empty}</p>`}
      <footer class="foot">
        <a href="${appPath(lang)}">${t.openApp}</a>
        <a href="${base(lang)}/">${t.home}</a>
      </footer>
    </main>`;
  return page({
    lang,
    title: BLOG_NAME[lang],
    description: BLOG_DESCRIPTION[lang],
    path: indexPath(lang),
    alternates: { en: indexPath("en"), fa: indexPath("fa") },
    body,
  });
};

const renderFeed = (posts, lang) => {
  const items = posts
    .filter((p) => p.versions[lang])
    .map((post) => {
      const v = post.versions[lang];
      const url = SITE + postPath(lang, post.slug);
      return `    <item>
      <title>${escapeHtml(v.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${v.date}T08:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeHtml(v.summary)}</description>
${v.tags.map((tag) => `      <category>${escapeHtml(tag)}</category>`).join("\n")}
      <content:encoded><![CDATA[${v.html.replaceAll("]]>", "]]]]><![CDATA[>").replace(/(src|href)="\//g, `$1="${SITE}/`)}]]></content:encoded>
    </item>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeHtml(BLOG_NAME[lang])}</title>
    <link>${SITE}${indexPath(lang)}</link>
    <atom:link href="${SITE}${feedPath(lang)}" rel="self" type="application/rss+xml" />
    <description>${escapeHtml(BLOG_DESCRIPTION[lang])}</description>
    <language>${lang === "fa" ? "fa-IR" : "en-US"}</language>
${items}
  </channel>
</rss>
`;
};

const sitemapEntries = (posts) => {
  const entry = (loc, alternates, lastmod, priority) => `  <url>
    <loc>${SITE}${loc}</loc>
${Object.entries(alternates)
  .map(([l, p]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${p}" />`)
  .join("\n")}${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
    <priority>${priority}</priority>
  </url>`;
  const indexAlt = { en: indexPath("en"), fa: indexPath("fa") };
  const latest = posts[0]?.date;
  return [
    entry(indexPath("en"), indexAlt, latest, "0.8"),
    entry(indexPath("fa"), indexAlt, latest, "0.8"),
    ...posts.flatMap((post) => {
      const alt = Object.fromEntries(Object.keys(post.versions).map((l) => [l, postPath(l, post.slug)]));
      return Object.values(post.versions).map((v) =>
        entry(postPath(v.lang, post.slug), alt, v.updated ?? v.date, "0.7"),
      );
    }),
  ].join("\n");
};

// Every generated file: path in the output → contents.
const buildFiles = (posts) => {
  const files = {};
  for (const lang of LANGS) {
    files[`${base(lang).slice(1)}${base(lang) ? "/" : ""}blog/index.html`] = renderIndexPage(posts, lang);
    files[`${base(lang).slice(1)}${base(lang) ? "/" : ""}blog/rss.xml`] = renderFeed(posts, lang);
    for (const post of posts) {
      if (post.versions[lang]) {
        files[`${postPath(lang, post.slug).slice(1)}index.html`] = renderPostPage(post, lang);
      }
    }
  }
  return files;
};

// ── Virtual modules ───────────────────────────────────────────────────────

const META_FIELDS = ["slug", "lang", "title", "date", "updated", "summary", "tags", "cover", "coverAlt", "draft", "minutes"];

const listModule = (posts) => {
  const list = posts.map((p) => ({
    slug: p.slug,
    date: p.date,
    versions: Object.fromEntries(
      Object.entries(p.versions).map(([lang, v]) => [
        lang,
        Object.fromEntries(META_FIELDS.map((f) => [f, v[f]])),
      ]),
    ),
  }));
  return `export const posts = ${JSON.stringify(list)};\n`;
};

const contentModule = (posts) => {
  const content = Object.fromEntries(
    posts.map((p) => [
      p.slug,
      Object.fromEntries(
        Object.entries(p.versions).map(([lang, v]) => [lang, { html: v.html, markdown: v.markdown }]),
      ),
    ]),
  );
  return `export const content = ${JSON.stringify(content)};\n`;
};

// ── Plugin ────────────────────────────────────────────────────────────────

export default function blog({ dir = "blog/posts" } = {}) {
  let root = process.cwd();
  let outDir = "dist";
  let isBuild = false;
  const postsDir = () => resolve(root, dir);
  const load = () => loadPosts(postsDir(), { includeDrafts: !isBuild });

  return {
    name: "portfolio-blog",

    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
      isBuild = config.command === "build";
    },

    resolveId(id) {
      if (id === LIST_ID || id === CONTENT_ID) return resolved(id);
    },

    load(id) {
      if (id !== resolved(LIST_ID) && id !== resolved(CONTENT_ID)) return;
      const posts = load();
      // `vite build --watch` rebuilds when a post changes (dev uses the watcher below).
      if (isBuild && existsSync(postsDir())) {
        for (const name of readdirSync(postsDir())) this.addWatchFile(join(postsDir(), name));
      }
      return id === resolved(LIST_ID) ? listModule(posts) : contentModule(posts);
    },

    configureServer(server) {
      server.watcher.add(postsDir());
      const refresh = (file) => {
        if (!file.startsWith(postsDir())) return;
        for (const id of [LIST_ID, CONTENT_ID]) {
          const mod = server.moduleGraph.getModuleById(resolved(id));
          if (mod) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", refresh);
      server.watcher.on("change", refresh);
      server.watcher.on("unlink", refresh);

      // Preview the static pages in development too: /blog/, /fa/blog/<slug>/ …
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? "").split("?")[0];
        if (!/^(\/fa)?\/blog(\/|$)/.test(path)) return next();
        let files;
        try {
          files = buildFiles(load());
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          return res.end(String(err.message));
        }
        let key = path.replace(/^\//, "");
        if (!key.endsWith(".xml") && !key.endsWith(".html")) key = `${key.replace(/\/?$/, "/")}index.html`;
        const body = files[key];
        if (!body) return next();
        res.setHeader(
          "Content-Type",
          key.endsWith(".xml") ? "application/rss+xml; charset=utf-8" : "text/html; charset=utf-8",
        );
        res.end(body);
      });
    },

    closeBundle() {
      if (!isBuild) return;
      const posts = load();
      for (const [file, body] of Object.entries(buildFiles(posts))) {
        const target = join(outDir, file);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, body);
      }
      // Add the blog to the sitemap that public/ provides.
      const sitemapFile = join(outDir, "sitemap.xml");
      const source = existsSync(sitemapFile)
        ? readFileSync(sitemapFile, "utf8")
        : readFileSync(resolve(root, "public/sitemap.xml"), "utf8");
      if (!source.includes("/blog/")) {
        writeFileSync(sitemapFile, source.replace("</urlset>", `${sitemapEntries(posts)}\n</urlset>`));
      }
    },
  };
}
