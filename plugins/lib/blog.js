// Blog posts: blog/posts/<slug>.<lang>.md (lang = en or fa) with front
// matter: title (required), date (required, YYYY-MM-DD), summary, tags,
// cover, coverAlt, updated, draft. Writing both <slug>.en.md and
// <slug>.fa.md makes one post in two languages. See blog/README.md.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";
import { parse as parseYaml } from "yaml";
import {
  AUTHOR,
  LANGS,
  PERSON_ID,
  SITE,
  WEBSITE_ID,
  base,
  breadcrumbLd,
  digits,
  escapeHtml,
  formatDate,
  jsonLd,
  other,
  page,
  siteFooter,
  siteHeader,
} from "./html.js";

const BLOG_NAME = { en: "Reza Abdollahi · Blog", fa: "وبلاگ رضا عبداللهی" };
const BLOG_DESCRIPTION = {
  en: "Reza Abdollahi's blog: notes on building software, full-stack engineering, Persian-first products and what he learns along the way.",
  fa: "وبلاگ رضا عبداللهی: یادداشت‌هایی درباره ساختن نرم‌افزار، توسعه فول‌استک، محصولات فارسی‌محور و چیزهایی که در مسیر یاد می‌گیرد.",
};

// ── Markdown ──────────────────────────────────────────────────────────────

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
        const id0 = slugify(stripTags(inner));
        const n = seen.get(id0) ?? 0;
        seen.set(id0, n + 1);
        const id = n ? `${id0}-${n}` : id0;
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
        return title ? `<figure>${img}<figcaption>${escapeHtml(title)}</figcaption></figure>` : img;
      },
      code({ text, lang }) {
        const cls = lang ? ` class="language-${escapeHtml(lang.split(/\s/)[0])}"` : "";
        return `<pre dir="ltr"><code${cls}>${escapeHtml(text)}</code></pre>\n`;
      },
    },
  });
  return marked;
};

const renderMarkdown = (markdown) =>
  createMarked()
    .parse(markdown)
    // Wide tables scroll inside the column instead of the page.
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, "</table></div>");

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
  const words = countWords(stripTags(html));
  const firstParagraph = /<p>([\s\S]*?)<\/p>/.exec(html)?.[1];

  return {
    slug,
    lang,
    title: String(data.title),
    date,
    updated: toIsoDate(data.updated, name, "updated"),
    summary: String(data.summary ?? (firstParagraph ? stripTags(firstParagraph) : "")).trim(),
    tags: [data.tags ?? []].flat().map(String).filter(Boolean),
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
export const loadPosts = (dir, { includeDrafts }) => {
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
    .map((p) => ({ ...p, date: Object.values(p.versions).map((v) => v.date).sort()[0] }))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
};

// ── URLs ──────────────────────────────────────────────────────────────────

export const blogIndexPath = (lang) => `${base(lang)}/blog/`;
export const postPath = (lang, slug) => `${base(lang)}/blog/${slug}/`;
const feedPath = (lang) => `${base(lang)}/blog/rss.xml`;
const appHash = (slug) => `#/blog${slug ? `/${slug}` : ""}`;

// The version to show for a language: its own, else the other one.
export const pickVersion = (post, lang) => post.versions[lang] ?? post.versions[other(lang)];

// ── Pages ─────────────────────────────────────────────────────────────────

const L = {
  en: {
    minutes: (n) => `${n} min read`,
    all: "All posts",
    openApp: "Open in the desktop",
    otherLabel: "Read in Persian",
    empty: "No posts yet.",
    updated: "Updated",
    lede: "Notes on building software, mostly full-stack engineering and Persian-first products.",
    title: "Blog",
    posts: (n) => `${n} ${n === 1 ? "post" : "posts"}`,
    langBadge: { fa: "فارسی", en: "English" },
    home: "Home",
  },
  fa: {
    minutes: (n) => `${digits(n, "fa")} دقیقه مطالعه`,
    all: "همه نوشته‌ها",
    openApp: "باز کردن در دسکتاپ",
    otherLabel: "Read in English",
    empty: "هنوز نوشته‌ای منتشر نشده.",
    updated: "به‌روزرسانی",
    lede: "یادداشت‌هایی درباره ساختن نرم‌افزار، بیشتر توسعه فول‌استک و محصولات فارسی‌محور.",
    title: "وبلاگ",
    posts: (n) => `${digits(n, "fa")} نوشته`,
    langBadge: { fa: "فارسی", en: "English" },
    home: "خانه",
  },
};

export const postListHtml = (posts, lang, { heading = "h3" } = {}) => {
  const t = L[lang];
  return posts
    .map((post) => {
      const v = pickVersion(post, lang);
      const badge = v.lang !== lang ? ` <span class="badge" lang="${v.lang}">${t.langBadge[v.lang]}</span>` : "";
      return `        <li lang="${v.lang}" dir="${v.lang === "fa" ? "rtl" : "ltr"}">
          <p class="meta"><time datetime="${v.date}">${formatDate(v.date, lang)}</time><span>${t.minutes(v.minutes)}</span>${badge}</p>
          <${heading}><a href="${postPath(v.lang, post.slug)}">${escapeHtml(v.title)}</a></${heading}>
          ${v.summary ? `<p>${escapeHtml(v.summary)}</p>` : ""}
        </li>`;
    })
    .join("\n");
};

const renderPostPage = (post, lang, site, subtleBlog = true) => {
  const v = post.versions[lang];
  const t = L[lang];
  const ol = other(lang);
  const alt = post.versions[ol];
  const path = postPath(lang, post.slug);
  const alternates = Object.fromEntries(Object.keys(post.versions).map((l) => [l, postPath(l, post.slug)]));
  const graph = [
    {
      "@type": "BlogPosting",
      "@id": `${SITE}${path}#post`,
      headline: v.title,
      description: v.summary,
      datePublished: v.date,
      dateModified: v.updated ?? v.date,
      inLanguage: lang,
      url: SITE + path,
      mainEntityOfPage: SITE + path,
      image: v.cover ? SITE + v.cover : `${SITE}/og-image.png`,
      keywords: v.tags.join(", ") || undefined,
      wordCount: v.words,
      author: { "@id": PERSON_ID, "@type": "Person", name: AUTHOR[lang], url: `${SITE}${base(lang)}/about/` },
      publisher: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
    breadcrumbLd([
      [t.home, `${base(lang)}/`],
      [t.title, blogIndexPath(lang)],
      [v.title, path],
    ]),
  ];
  const body = `${siteHeader(lang, { active: "blog", otherHref: alt ? postPath(ol, post.slug) : null, appHash: appHash(post.slug), subtleBlog })}
    <main id="main-content" tabindex="-1" class="narrow">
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
        <p class="btns">
          <a class="btn" href="${blogIndexPath(lang)}">${t.all}</a>
          <a class="btn" href="${base(lang)}/${appHash(post.slug)}">${t.openApp}</a>
          ${alt ? `<a class="btn" href="${postPath(ol, post.slug)}" lang="${ol}">${t.otherLabel}</a>` : ""}
        </p>
      </article>
    </main>
${siteFooter(lang, site.profile, site.socials, appHash(post.slug))}`;
  return page({
    lang,
    title: `${v.title} · ${AUTHOR[lang]}`,
    description: v.summary || BLOG_DESCRIPTION[lang],
    path,
    alternates,
    image: v.cover,
    type: "article",
    head: `<meta property="article:published_time" content="${v.date}">
    <meta property="article:author" content="${SITE}${base(lang)}/about/">
    ${jsonLd(graph)}`,
    body,
  });
};

const renderIndexPage = (posts, lang, site) => {
  const t = L[lang];
  const graph = [
    {
      "@type": "Blog",
      "@id": `${SITE}${blogIndexPath(lang)}#blog`,
      name: BLOG_NAME[lang],
      description: BLOG_DESCRIPTION[lang],
      url: SITE + blogIndexPath(lang),
      inLanguage: lang,
      author: { "@id": PERSON_ID },
      blogPost: posts.map((p) => ({ "@id": `${SITE}${postPath(pickVersion(p, lang).lang, p.slug)}#post` })),
    },
    breadcrumbLd([
      [t.home, `${base(lang)}/`],
      [t.title, blogIndexPath(lang)],
    ]),
  ];
  const subtleBlog = posts.length < 3;
  const body = `${siteHeader(lang, { active: "blog", otherHref: blogIndexPath(other(lang)), appHash: appHash(), subtleBlog })}
    <main id="main-content" tabindex="-1" class="narrow">
      <p class="meta">${t.posts(posts.length)} · <a href="${feedPath(lang)}">RSS</a></p>
      <h1>${t.title}</h1>
      <p class="lede">${t.lede}</p>
      ${posts.length ? `<ul class="list">\n${postListHtml(posts, lang, { heading: "h2" })}\n      </ul>` : `<p>${t.empty}</p>`}
    </main>
${siteFooter(lang, site.profile, site.socials, appHash())}`;
  return page({
    lang,
    title: BLOG_NAME[lang],
    description: BLOG_DESCRIPTION[lang],
    path: blogIndexPath(lang),
    alternates: { en: blogIndexPath("en"), fa: blogIndexPath("fa") },
    head: jsonLd(graph),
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
    <link>${SITE}${blogIndexPath(lang)}</link>
    <atom:link href="${SITE}${feedPath(lang)}" rel="self" type="application/rss+xml" />
    <description>${escapeHtml(BLOG_DESCRIPTION[lang])}</description>
    <language>${lang === "fa" ? "fa-IR" : "en-US"}</language>
${items}
  </channel>
</rss>
`;
};

// Output path → contents, plus the sitemap entries for them.
export const blogFiles = (posts, site) => {
  const files = {};
  const urls = [];
  const indexAlt = { en: blogIndexPath("en"), fa: blogIndexPath("fa") };
  const subtleBlog = posts.length < 3;
  for (const lang of LANGS) {
    files[`${blogIndexPath(lang).slice(1)}index.html`] = renderIndexPage(posts, lang, site);
    files[feedPath(lang).slice(1)] = renderFeed(posts, lang);
    urls.push({ path: blogIndexPath(lang), alternates: indexAlt, lastmod: posts[0]?.date ?? new Date().toISOString().slice(0, 10), priority: 0.7 });
    for (const post of posts) {
      const v = post.versions[lang];
      if (!v) continue;
      files[`${postPath(lang, post.slug).slice(1)}index.html`] = renderPostPage(post, lang, site, subtleBlog);
      urls.push({
        path: postPath(lang, post.slug),
        alternates: Object.fromEntries(Object.keys(post.versions).map((l) => [l, postPath(l, post.slug)])),
        lastmod: v.updated ?? v.date,
        priority: 0.6,
        images: v.cover ? [v.cover] : [],
      });
    }
  }
  return { files, urls };
};

// ── Virtual modules ───────────────────────────────────────────────────────

const META_FIELDS = ["slug", "lang", "title", "date", "updated", "summary", "tags", "cover", "coverAlt", "draft", "minutes"];

export const listModule = (posts) => {
  const list = posts.map((p) => ({
    slug: p.slug,
    date: p.date,
    versions: Object.fromEntries(
      Object.entries(p.versions).map(([lang, v]) => [lang, Object.fromEntries(META_FIELDS.map((f) => [f, v[f]]))]),
    ),
  }));
  return `export const posts = ${JSON.stringify(list)};\n`;
};

export const contentModule = (posts) => {
  const content = Object.fromEntries(
    posts.map((p) => [
      p.slug,
      Object.fromEntries(Object.entries(p.versions).map(([lang, v]) => [lang, { html: v.html, markdown: v.markdown }])),
    ]),
  );
  return `export const content = ${JSON.stringify(content)};\n`;
};
