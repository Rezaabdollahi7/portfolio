// Crawlable pages built from the same data as the desktop: /about/ and
// /projects/<slug>/ in English and Persian. The desktop's #/ routes can't be
// indexed; these can, and they link back to the desktop.

import {
  AUTHOR,
  LANGS,
  PERSON_ID,
  SITE,
  WEBSITE_ID,
  base,
  breadcrumbLd,
  escapeHtml,
  jsonLd,
  organizationLd,
  other,
  page,
  personLd,
  siteFooter,
  siteHeader,
  websiteLd,
} from "./html.js";
import { pickVersion, postListHtml } from "./blog.js";

export const aboutPath = (lang) => `${base(lang)}/about/`;
export const projectsPath = (lang) => `${base(lang)}/projects/`;
export const projectPath = (lang, slug) => `${base(lang)}/projects/${slug}/`;

// Site data in one language, merged the way src/i18n/content.js does it.
export const localize = (data, lang) => {
  const { profile, profileFa, socials, skills, skillCategoriesFa, projects, archive, projectsFa, archiveFa, linkLabelsFa, ui } = data;
  const t = (key) => ui[lang]?.[key] ?? ui.en[key] ?? key;
  if (lang !== "fa") return { lang, t, profile, socials, skills, projects, archive };
  return {
    lang,
    t,
    socials,
    profile: { ...profile, ...profileFa },
    skills: skills.map((g) => ({ ...g, category: skillCategoriesFa[g.category] ?? g.category })),
    projects: projects.map((p) => ({
      ...p,
      ...projectsFa[p.id],
      links: p.links.map((l) => ({ ...l, label: linkLabelsFa[l.label] ?? l.label })),
    })),
    archive: archive.map((a) => ({ ...a, ...archiveFa[a.id] })),
  };
};

const L = {
  en: {
    home: "Home",
    aboutTitle: "About Reza Abdollahi · Full-Stack Software Engineer in Tehran",
    role: "Full-stack software engineer in Tehran, Iran · Founder of NextApps",
    about: "About",
    focus: "What I work on",
    selected: "Selected projects",
    allProjects: "All projects",
    skills: "Skills",
    education: "Education",
    writing: "Latest writing",
    contact: "Get in touch",
    resume: "Resume (PDF)",
    email: "Email me",
    desktop: "Explore the interactive desktop",
    projectsTitle: "Projects · Reza Abdollahi",
    projectsDescription:
      "Projects by Reza Abdollahi, full-stack software engineer: SaaS products, open-source tools and client work, from Dofixo and Finora to YouTube Learner.",
    openInDesktop: "Open in the desktop",
    visit: "Visit",
    by: "by Reza Abdollahi",
  },
  fa: {
    home: "خانه",
    aboutTitle: "درباره رضا عبداللهی · مهندس نرم‌افزار فول‌استک در تهران",
    role: "مهندس نرم‌افزار فول‌استک در تهران · بنیان‌گذار NextApps",
    about: "درباره من",
    focus: "روی چه کار می‌کنم",
    selected: "پروژه‌های منتخب",
    allProjects: "همه پروژه‌ها",
    skills: "مهارت‌ها",
    education: "تحصیلات",
    writing: "تازه‌ترین نوشته‌ها",
    contact: "ارتباط با من",
    resume: "رزومه (PDF)",
    email: "ایمیل بزنید",
    desktop: "دیدن نسخه تعاملی دسکتاپ",
    projectsTitle: "پروژه‌های رضا عبداللهی",
    projectsDescription:
      "پروژه‌های رضا عبداللهی، مهندس نرم‌افزار فول‌استک: محصولات SaaS، ابزارهای متن‌باز و پروژه‌های مشتری، از دوفیکسو و Finora تا یوتیوب‌لرنر.",
    openInDesktop: "باز کردن در دسکتاپ",
    visit: "دیدن",
    by: "از رضا عبداللهی",
  },
};

const card = (p, lang, t) => `        <li class="card">
          <a href="${projectPath(lang, p.slug)}">
            <img src="${p.thumbnail}" alt="${escapeHtml(`${p.title}: ${p.tagline}`)}" width="1440" height="900" loading="lazy" decoding="async">
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.tagline)}</p>
            <p class="meta"><span>${escapeHtml(p.kind)}</span><span>${p.year}</span><span>${t(`status.${p.status}`)}</span></p>
          </a>
        </li>`;

// ── About ─────────────────────────────────────────────────────────────────

const renderAbout = (data, lang, posts) => {
  const c = localize(data, lang);
  const l = L[lang];
  const { profile, t } = c;
  const path = aboutPath(lang);
  const description = `${profile.summary[0]} ${profile.summary[1]}`.slice(0, 300);
  const graph = [
    {
      "@type": "ProfilePage",
      "@id": `${SITE}${path}#page`,
      url: SITE + path,
      name: l.aboutTitle,
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
      dateModified: new Date().toISOString().slice(0, 10),
    },
    personLd(data.profile, data.socials, lang),
    breadcrumbLd([
      [l.home, `${base(lang)}/`],
      [l.about, path],
    ]),
  ];
  const latest = posts.slice(0, 3);
  const body = `${siteHeader(lang, { active: "about", otherHref: aboutPath(other(lang)), appHash: "#/about" })}
    <main>
      <section class="hero">
        <img src="${profile.photo}" alt="${AUTHOR[lang]}" width="512" height="512">
        <div>
          <h1>${AUTHOR[lang]}</h1>
          <p class="lede">${l.role}</p>
          <p class="meta"><span>${escapeHtml(profile.availability)}</span></p>
        </div>
      </section>
      <p class="btns">
        <a class="btn primary" href="mailto:${profile.email}">${l.email}</a>
        <a class="btn" href="${profile.resumeUrl}">${l.resume}</a>
        <a class="btn" href="${base(lang)}/">${l.desktop}</a>
      </p>

      <h2>${l.about}</h2>
      <div class="prose">
        ${profile.summary.map((s) => `<p>${escapeHtml(s)}</p>`).join("\n        ")}
      </div>

      <h2>${l.focus}</h2>
      <ul class="bullets">
        ${profile.focus.map((f) => `<li>${escapeHtml(f)}</li>`).join("\n        ")}
      </ul>

      <h2>${l.selected}</h2>
      <ul class="grid">
${c.projects.slice(0, 6).map((p) => card(p, lang, t)).join("\n")}
      </ul>
      <p><a href="${projectsPath(lang)}">${l.allProjects} →</a></p>

      <h2>${l.skills}</h2>
      <dl class="skills">
        ${c.skills.map((g) => `<div><dt>${escapeHtml(g.category)}</dt><dd>${g.items.join(" · ")}</dd></div>`).join("\n        ")}
      </dl>

      <h2>${l.education}</h2>
      <p><strong>${escapeHtml(profile.education)}</strong><br>${escapeHtml(profile.university)}</p>
${latest.length ? `
      <h2>${l.writing}</h2>
      <ul class="list">
${postListHtml(latest, lang)}
      </ul>` : ""}

      <h2>${l.contact}</h2>
      <ul class="bullets">
        <li><a href="mailto:${profile.email}">${profile.email}</a></li>
        ${data.socials
          .filter((s) => s.href.startsWith("https://"))
          .map((s) => `<li><a href="${s.href}" rel="me noopener" target="_blank">${s.label} · ${s.handle}</a></li>`)
          .join("\n        ")}
      </ul>
    </main>
${siteFooter(lang, profile, data.socials, "#/about")}`;
  return page({
    lang,
    title: l.aboutTitle,
    description,
    path,
    alternates: { en: aboutPath("en"), fa: aboutPath("fa") },
    image: "/og-image.png",
    type: "profile",
    head: `<meta property="profile:first_name" content="${lang === "fa" ? "رضا" : "Reza"}">
    <meta property="profile:last_name" content="${lang === "fa" ? "عبداللهی" : "Abdollahi"}">
    ${jsonLd(graph)}`,
    body,
  });
};

// ── Projects ──────────────────────────────────────────────────────────────

const renderProjects = (data, lang) => {
  const c = localize(data, lang);
  const l = L[lang];
  const { t } = c;
  const path = projectsPath(lang);
  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${SITE}${path}#page`,
      url: SITE + path,
      name: l.projectsTitle,
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": PERSON_ID },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: c.projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + projectPath(lang, p.slug), name: p.title })),
      },
    },
    breadcrumbLd([
      [l.home, `${base(lang)}/`],
      [t("projects.title"), path],
    ]),
  ];
  const body = `${siteHeader(lang, { active: "projects", otherHref: projectsPath(other(lang)), appHash: "#/projects" })}
    <main>
      <h1>${t("projects.title")}</h1>
      <p class="lede">${escapeHtml(t("projects.lede"))}</p>
      <ul class="grid">
${c.projects.map((p) => card(p, lang, t)).join("\n")}
      </ul>

      <h2>${t("projects.earlier")}</h2>
      <ul class="list">
        ${c.archive
          .map(
            (a) => `<li><h3><a href="${a.live}" target="_blank" rel="noopener">${escapeHtml(a.title)}</a></h3><p>${escapeHtml(a.description)}</p><p class="meta"><span>${a.year}</span><span>${a.stack.join(" · ")}</span><a href="${a.source}" target="_blank" rel="noopener">GitHub</a></p></li>`,
          )
          .join("\n        ")}
      </ul>
    </main>
${siteFooter(lang, c.profile, data.socials, "#/projects")}`;
  return page({
    lang,
    title: l.projectsTitle,
    description: l.projectsDescription,
    path,
    alternates: { en: projectsPath("en"), fa: projectsPath("fa") },
    head: jsonLd(graph),
    body,
  });
};

const renderProject = (data, lang, index) => {
  const c = localize(data, lang);
  const l = L[lang];
  const { t } = c;
  const p = c.projects[index];
  const next = c.projects[(index + 1) % c.projects.length];
  const path = projectPath(lang, p.slug);
  const source = p.links.find((x) => x.kind === "source");
  const graph = [
    {
      "@type": source ? "SoftwareSourceCode" : "CreativeWork",
      "@id": `${SITE}${path}#project`,
      name: p.title,
      headline: `${p.title}: ${p.tagline}`,
      description: p.summary,
      url: SITE + path,
      image: p.screenshots.slice(0, 4).map((s) => SITE + s),
      inLanguage: lang,
      dateCreated: p.year,
      keywords: p.stack.join(", "),
      creator: { "@id": PERSON_ID, "@type": "Person", name: AUTHOR[lang], url: SITE + aboutPath(lang) },
      author: { "@id": PERSON_ID },
      ...(source ? { codeRepository: source.href } : {}),
      sameAs: p.links.map((x) => x.href),
      isPartOf: { "@id": WEBSITE_ID },
    },
    breadcrumbLd([
      [l.home, `${base(lang)}/`],
      [t("projects.title"), projectsPath(lang)],
      [p.title, path],
    ]),
  ];
  const hash = `#/projects/${p.slug}`;
  const body = `${siteHeader(lang, { active: "projects", otherHref: projectPath(other(lang), p.slug), appHash: hash })}
    <main>
      <article>
        <p class="meta"><span>${escapeHtml(p.kind)}</span><span>${p.year}</span><span>${t(`status.${p.status}`)}</span><span>${l.by}</span></p>
        <h1>${escapeHtml(p.title)}</h1>
        <p class="lede">${escapeHtml(p.tagline)}</p>
        <p class="btns">
          ${p.links.map((x, i) => `<a class="btn${i === 0 ? " primary" : ""}" href="${x.href}" target="_blank" rel="noopener">${escapeHtml(x.label)} ↗</a>`).join("\n          ")}
          ${p.privateSource ? `<span class="btn" aria-disabled="true">🔒 ${t("projects.private")}</span>` : ""}
          <a class="btn" href="${base(lang)}/${hash}">${l.openInDesktop}</a>
        </p>
        <img class="cover" src="${p.thumbnail}" alt="${escapeHtml(`${p.title}: ${p.captions?.[0] ?? p.tagline}`)}" width="1440" height="900" fetchpriority="high" style="margin-top:28px">

        <dl class="facts">
          <div><dt>${t("projects.type")}</dt><dd>${escapeHtml(p.kind)}</dd></div>
          <div><dt>${t("projects.year")}</dt><dd>${p.year}</dd></div>
          <div><dt>${t("projects.status")}</dt><dd>${t(`status.${p.status}`)}</dd></div>
          ${p.rtl ? `<div><dt>${t("projects.language")}</dt><dd>${t("projects.rtl")}</dd></div>` : ""}
        </dl>

        <h2>${t("projects.overview")}</h2>
        <div class="prose">
          ${p.description.map((d) => `<p>${escapeHtml(d)}</p>`).join("\n          ")}
        </div>
${p.features?.length ? `
        <h2>${t("projects.features")}</h2>
        <dl class="features">
          ${p.features.map((f) => `<div><dt>${escapeHtml(f.title)}</dt><dd>${escapeHtml(f.text)}</dd></div>`).join("\n          ")}
        </dl>` : ""}

        <h2>${t("projects.highlights")}</h2>
        <ul class="bullets">
          ${p.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("\n          ")}
        </ul>

        <h2>${t("projects.stack")}</h2>
        <ul class="tags">${p.stack.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>

        <h2>${t("projects.screens")}</h2>
        <div class="shots">
          ${p.screenshots
            .map((s, i) => {
              const cap = p.captions?.[i];
              return `<figure><a href="${s}"><img src="${s}" alt="${escapeHtml(cap ? `${p.title}: ${cap}` : `${p.title} screenshot ${i + 1}`)}" loading="lazy" decoding="async"></a>${cap ? `<figcaption>${escapeHtml(cap)}</figcaption>` : ""}</figure>`;
            })
            .join("\n          ")}
        </div>

        <a class="next" href="${projectPath(lang, next.slug)}"><span>${t("projects.next")}</span><strong>${escapeHtml(next.title)} →</strong></a>
      </article>
    </main>
${siteFooter(lang, c.profile, data.socials, hash)}`;
  return page({
    lang,
    title: `${p.title}: ${p.tagline} · ${AUTHOR[lang]}`,
    description: p.summary,
    path,
    alternates: { en: projectPath("en", p.slug), fa: projectPath("fa", p.slug) },
    image: p.thumbnail,
    type: "article",
    head: jsonLd(graph),
    body,
  });
};

// Output path → contents, plus the sitemap entries for them.
export const sitePages = (data, posts) => {
  const files = {};
  const urls = [];
  const pair = (fn) => ({ en: fn("en"), fa: fn("fa") });
  for (const lang of LANGS) {
    const visible = posts.filter((p) => pickVersion(p, lang));
    files[`${aboutPath(lang).slice(1)}index.html`] = renderAbout(data, lang, visible);
    urls.push({ path: aboutPath(lang), alternates: pair(aboutPath), priority: 0.9, images: [data.profile.photo] });
    files[`${projectsPath(lang).slice(1)}index.html`] = renderProjects(data, lang);
    urls.push({ path: projectsPath(lang), alternates: pair(projectsPath), priority: 0.8 });
    data.projects.forEach((p, i) => {
      files[`${projectPath(lang, p.slug).slice(1)}index.html`] = renderProject(data, lang, i);
      urls.push({
        path: projectPath(lang, p.slug),
        alternates: pair((l) => projectPath(l, p.slug)),
        priority: 0.7,
        images: p.screenshots.slice(0, 6),
      });
    });
  }
  return { files, urls };
};

// JSON-LD for the two desktop entry pages (/ and /fa/).
export const homeJsonLd = (data, lang) => {
  const path = `${base(lang)}/`;
  return jsonLd([
    websiteLd(lang),
    {
      "@type": "ProfilePage",
      "@id": `${SITE}${path}#page`,
      url: SITE + path,
      name: lang === "fa" ? "رضا عبداللهی · مهندس نرم‌افزار فول‌استک" : "Reza Abdollahi · Full-Stack Software Engineer",
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
    },
    personLd(data.profile, data.socials, lang),
    organizationLd(),
  ]);
};

// sitemap.xml with hreflang alternates and images.
export const sitemap = (urls) => {
  const entry = ({ path, alternates = {}, lastmod, priority, images = [] }) => `  <url>
    <loc>${SITE}${path}</loc>
${Object.entries(alternates)
  .map(([l, p]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${p}" />`)
  .concat(alternates.en ? [`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${alternates.en}" />`] : [])
  .join("\n")}${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
    <priority>${priority.toFixed(1)}</priority>
${images.map((src) => `    <image:image><image:loc>${SITE}${src}</image:loc></image:image>`).join("\n")}
  </url>`.replace(/\n\n/g, "\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(entry).join("\n")}
</urlset>
`;
};

