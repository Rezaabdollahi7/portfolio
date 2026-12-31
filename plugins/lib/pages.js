// Crawlable pages built from the same data as the desktop: /about/, /projects/,
// /projects/<slug>/ and /contact/ in English and Persian. The desktop's #/ routes
// can't be indexed; these can, and they link back to the desktop.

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
export const contactPath = (lang) => `${base(lang)}/contact/`;

// Site data in one language, merged the way src/i18n/content.js does it.
export const localize = (data, lang) => {
  const {
    profile,
    profileFa,
    socials,
    experience,
    experienceFa,
    languages,
    languagesFa,
    testimonials,
    skills,
    skillCategoriesFa,
    projects,
    employmentHighlights,
    archive,
    projectsFa,
    employmentHighlightsFa,
    archiveFa,
    linkLabelsFa,
    ui,
  } = data;
  const t = (key) => ui[lang]?.[key] ?? ui.en[key] ?? key;
  if (lang !== "fa") {
    return { lang, t, profile, socials, experience, languages, testimonials, skills, projects, employmentHighlights, archive };
  }
  return {
    lang,
    t,
    socials,
    testimonials,
    profile: { ...profile, ...profileFa },
    experience: experience.map((e) => ({ ...e, ...experienceFa[e.id] })),
    languages: languagesFa,
    skills: skills.map((g) => ({ ...g, category: skillCategoriesFa[g.category] ?? g.category })),
    projects: projects.map((p) => ({
      ...p,
      ...projectsFa[p.id],
      links: p.links.map((l) => ({ ...l, label: linkLabelsFa[l.label] ?? l.label })),
    })),
    employmentHighlights: employmentHighlights.map((e) => ({ ...e, ...employmentHighlightsFa[e.id] })),
    archive: archive.map((a) => ({ ...a, ...archiveFa[a.id] })),
  };
};

const L = {
  en: {
    home: "Home",
    aboutTitle: "About Reza Abdollahi · Full-Stack Software Engineer",
    roleLine: "Full-Stack Software Engineer",
    subtitleLine: "AI-augmented product development · Persian-first SaaS",
    about: "About",
    workflow: "AI-augmented development workflow",
    experience: "Experience",
    focus: "What I work on",
    selected: "Selected projects",
    allProjects: "All projects",
    skills: "Skills",
    education: "Education",
    languages: "Languages",
    testimonials: "Testimonials",
    writing: "Latest writing",
    contact: "Contact",
    contactTitle: "Contact Reza Abdollahi · Full-Stack Software Engineer",
    contactDesc:
      "Contact Reza Abdollahi, Full-Stack Software Engineer based in Tehran, Iran (UTC+3:30), overlapping European working hours. Remote-friendly · Replies within 1 business day.",
    contactLede: "Open to freelance and full-time full-stack roles.",
    locationLabel: "Location & hours",
    availabilityLabel: "Availability",
    emailLabel: "Email",
    phoneLabel: "Phone",
    resume: "Resume (PDF)",
    resumeOnePage: "1-page PDF",
    resumeFa: "Persian PDF",
    email: "Email me",
    desktop: "Explore the interactive desktop",
    openMail: "Send via desktop Mail",
    projectsTitle: "Projects · Reza Abdollahi",
    projectsDescription:
      "Projects by Reza Abdollahi, Full-Stack Software Engineer: Dofixo, YouTube Learner, Finora, Secure Assessment Dashboard, NextApps and macOS Portfolio.",
    openInDesktop: "Open in the desktop",
    productsShipped: "Active portfolio projects",
    liveSaas: "Live SaaS",
    githubContrib: "Open source & live commits on GitHub",
    by: "by Reza Abdollahi",
    employmentWork: "Built in employment",
    employmentNote: "Listed under Experience — link opens the external product site.",
    viewExperience: "View Experience",
    role: "Role",
    timeline: "Timeline",
    outcome: "Outcome",
    linkStatus: "Link status",
    lastChecked: "Last checked",
    notChecked: "Pending verification",
  },
  fa: {
    home: "خانه",
    aboutTitle: "درباره رضا عبداللهی · مهندس نرم‌افزار فول‌استک",
    roleLine: "مهندس نرم‌افزار فول‌استک",
    subtitleLine: "توسعه محصول با کمک هوش مصنوعی · SaaS فارسی‌محور",
    about: "درباره من",
    workflow: "جریان کاری تقویت‌شده با هوش مصنوعی",
    experience: "تجربه کاری",
    focus: "روی چه کار می‌کنم",
    selected: "پروژه‌های منتخب",
    allProjects: "همه پروژه‌ها",
    skills: "مهارت‌ها",
    education: "تحصیلات",
    languages: "زبان‌ها",
    testimonials: "نظرات همکاران و مشتریان",
    writing: "تازه‌ترین نوشته‌ها",
    contact: "تماس",
    contactTitle: "تماس با رضا عبداللهی · مهندس نرم‌افزار فول‌استک",
    contactDesc:
      "ارتباط با رضا عبداللهی، مهندس نرم‌افزار فول‌استک ساکن تهران، ایران (UTC+3:30)، هم‌زمان با ساعات کاری اروپا. مناسب همکاری دورکاری · پاسخ‌گویی حداکثر تا ۱ روز کاری.",
    contactLede: "آماده همکاری فریلنس و تمام‌وقت در نقش فول‌استک.",
    locationLabel: "مکان و ساعات کاری",
    availabilityLabel: "وضعیت همکاری",
    emailLabel: "ایمیل",
    phoneLabel: "تلفن",
    resume: "رزومه (PDF)",
    resumeOnePage: "نسخه تک‌صفحه‌ای",
    resumeFa: "رزومه فارسی PDF",
    email: "ایمیل بزنید",
    desktop: "دیدن نسخه تعاملی دسکتاپ",
    openMail: "ارسال پیام از طریق دسکتاپ",
    projectsTitle: "پروژه‌های رضا عبداللهی",
    projectsDescription:
      "پروژه‌های رضا عبداللهی، مهندس نرم‌افزار فول‌استک: دوفیکسو، یوتیوب‌لرنر، Finora، داشبورد ارزیابی امنیتی، NextApps و پورتفولیوی macOS.",
    openInDesktop: "باز کردن در دسکتاپ",
    productsShipped: "پروژه‌های فعال پورتفولیو",
    liveSaas: "SaaS فعال",
    githubContrib: "مخازن متن‌باز و کامیت‌های زنده در گیت‌هاب",
    by: "از رضا عبداللهی",
    employmentWork: "ساخته‌شده در همکاری شغلی",
    employmentNote: "در بخش تجربه کاری آمده است — پیوند، سایت بیرونی محصول را باز می‌کند.",
    viewExperience: "مشاهده تجربه کاری",
    role: "نقش",
    timeline: "بازه زمانی",
    outcome: "نتیجه",
    linkStatus: "وضعیت لینک",
    lastChecked: "آخرین بررسی",
    notChecked: "در انتظار بررسی",
  },
};

const card = (p, lang, t) => `        <li class="card">
          <a href="${projectPath(lang, p.slug)}">
            <img src="${p.thumbnail}" alt="${escapeHtml(`${p.title}: ${p.tagline}`)}" width="1440" height="900" loading="lazy" decoding="async">
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.tagline)}</p>
            <p class="meta"><span>${escapeHtml(p.role ?? p.kind)}</span><span>${digits(p.timeline ?? p.year, lang)}</span><span>${t(`status.${p.status}`)}</span></p>
          </a>
        </li>`;

const experienceListHtml = (list) =>
  list
    .map(
      (item) => `      <div class="exp-item">
        <div class="exp-head">
          <h3>${escapeHtml(item.role)} — ${escapeHtml(item.company)}${item.status ? ` <span class="badge">${escapeHtml(item.status)}</span>` : ""}</h3>
          <span class="meta">${item.dates ? `<span>${escapeHtml(item.dates)}</span>` : ""}${item.companyUrl ? `<a href="${item.companyUrl}" target="_blank" rel="noopener">${escapeHtml(item.companyUrl.replace(/^https?:\/\//, ""))} ↗</a>` : ""}</span>
        </div>
        <p>${escapeHtml(item.summary)}</p>
        ${item.bullets?.length ? `<ul>${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
      </div>`,
    )
    .join("\n");

// ── About ─────────────────────────────────────────────────────────────────

const renderAbout = (data, lang, posts, subtleBlog) => {
  const c = localize(data, lang);
  const l = L[lang];
  const { profile, t } = c;
  const path = aboutPath(lang);
  const description = `${profile.role} · ${profile.subtitle}. ${profile.summary[0]}`.slice(0, 300);
  const today = new Date().toISOString().slice(0, 10);
  const graph = [
    websiteLd(lang),
    {
      "@type": "ProfilePage",
      "@id": `${SITE}${path}#page`,
      url: SITE + path,
      name: l.aboutTitle,
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
      dateModified: today,
    },
    personLd(data.profile, data.socials, lang),
    organizationLd(),
    breadcrumbLd([
      [l.home, `${base(lang)}/`],
      [l.about, path],
    ]),
  ];
  const latest = posts.slice(0, 3);
  const resumeHref = lang === "fa" ? profile.resumeFaUrl : profile.resumeUrl;
  const github = data.socials.find((s) => s.id === "github");

  const body = `${siteHeader(lang, { active: "about", otherHref: aboutPath(other(lang)), appHash: "#/about", subtleBlog })}
    <main id="main-content" tabindex="-1">
      <section class="hero">
        <img src="${profile.photo}" alt="${AUTHOR[lang]}" width="512" height="512">
        <div>
          <h1>${AUTHOR[lang]}</h1>
          <p class="subtitle">${l.roleLine} · ${l.subtitleLine}</p>
          <p class="meta" style="margin-top:6px"><span>${escapeHtml(profile.location)}</span></p>
          <p class="meta" style="margin-top:4px"><span>${escapeHtml(profile.availability)}</span></p>
        </div>
      </section>
      <p class="btns">
        <a class="btn primary" href="${projectsPath(lang)}">${l.allProjects}</a>
        <a class="btn" href="${resumeHref}">${l.resume}</a>
        <a class="btn" href="${contactPath(lang)}">${l.contact}</a>
        <a class="btn" href="${base(lang)}/">${l.desktop}</a>
      </p>

      <ul class="proof-strip" aria-label="Highlights">
        <li><strong>${escapeHtml(profile.proof.dofixoUsers)}</strong><span>${escapeHtml(profile.proof.dofixoSummary)}</span></li>
        <li><strong>${digits(c.projects.length, lang)}</strong><span>${l.productsShipped}</span></li>
        <li><a href="${github.href}" target="_blank" rel="me noopener"><strong>${escapeHtml(github.handle)}</strong><span>${l.githubContrib}</span></a></li>
      </ul>

      <h2>${l.about}</h2>
      <div class="prose">
        ${profile.summary.map((s) => `<p>${escapeHtml(s)}</p>`).join("\n        ")}
      </div>
      <div class="workflow">
        <strong>${l.workflow}:</strong> ${escapeHtml(profile.aiWorkflow)}
      </div>

      <h2 id="experience">${l.experience}</h2>
${experienceListHtml(c.experience)}

      <h2>${l.focus}</h2>
      <ul class="bullets">
        ${profile.focus.map((f) => `<li>${escapeHtml(f)}</li>`).join("\n        ")}
      </ul>

      <h2>${l.selected}</h2>
      <ul class="grid">
${c.projects.map((p) => card(p, lang, t)).join("\n")}
      </ul>
      <p style="margin-top:18px"><a href="${projectsPath(lang)}">${l.allProjects} →</a></p>

      <h2>${l.skills}</h2>
      <dl class="skills">
        ${c.skills.map((g) => `<div><dt>${escapeHtml(g.category)}</dt><dd>${g.items.join(" · ")}</dd></div>`).join("\n        ")}
      </dl>

      <h2>${l.education}</h2>
      <p><strong>${escapeHtml(profile.education)}</strong>${profile.graduationYear ? ` · ${escapeHtml(profile.graduationYear)}` : ""}<br>${escapeHtml(profile.university)}</p>

      <h2>${l.languages}</h2>
      <p>${escapeHtml(c.languages.map((x) => (x.level ? `${x.language} (${x.level})` : x.language)).join(" · "))}</p>
${c.testimonials?.length ? `
      <h2>${l.testimonials}</h2>
      <ul class="testimonials">
        ${c.testimonials.map((q) => `<li><blockquote><p>${escapeHtml(q.quote)}</p><footer>— ${escapeHtml(q.name)}, ${escapeHtml(q.role)}</footer></blockquote></li>`).join("\n        ")}
      </ul>` : ""}
${latest.length ? `
      <h2>${l.writing}</h2>
      <ul class="list">
${postListHtml(latest, lang)}
      </ul>` : ""}

      <h2>${l.contact}</h2>
      <p>${escapeHtml(profile.remoteNote)}</p>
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

const renderProjects = (data, lang, subtleBlog) => {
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
  const body = `${siteHeader(lang, { active: "projects", otherHref: projectsPath(other(lang)), appHash: "#/projects", subtleBlog })}
    <main id="main-content" tabindex="-1">
      <h1>${t("projects.title")}</h1>
      <p class="lede">${escapeHtml(t("projects.lede"))}</p>
      <ul class="grid">
${c.projects.map((p) => card(p, lang, t)).join("\n")}
      </ul>

      ${c.employmentHighlights?.length ? `<h2>${l.employmentWork}</h2>
      <ul class="list">
        ${c.employmentHighlights
          .map(
            (item) => `<li><h3><a href="${item.href}" target="_blank" rel="noopener">${escapeHtml(item.title)} ↗</a></h3><p>${escapeHtml(item.description)}</p><p class="meta"><span>${escapeHtml(item.role)}</span><span>${l.employmentNote}</span><a href="${aboutPath(lang)}#experience">${l.viewExperience} →</a></p></li>`,
          )
          .join("\n        ")}
      </ul>` : ""}

      <h2>${t("projects.earlier")}</h2>
      <ul class="list">
        ${c.archive
          .map(
            (a) => `<li><h3><a href="${a.live}" target="_blank" rel="noopener">${escapeHtml(a.title)}</a></h3><p>${escapeHtml(a.description)}</p><p class="meta"><span>${digits(a.year, lang)}</span><span>${a.stack.join(" · ")}</span><a href="${a.source}" target="_blank" rel="noopener">GitHub</a></p></li>`,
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

const renderProject = (data, lang, index, subtleBlog) => {
  const c = localize(data, lang);
  const l = L[lang];
  const { t } = c;
  const p = c.projects[index];
  const next = c.projects[(index + 1) % c.projects.length];
  const path = projectPath(lang, p.slug);
  const source = p.links.find((x) => x.kind === "source");
  const timeline = p.timeline ?? p.year;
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
      ...(p.links.length ? { sameAs: p.links.map((x) => x.href) } : {}),
      isPartOf: { "@id": WEBSITE_ID },
    },
    breadcrumbLd([
      [l.home, `${base(lang)}/`],
      [t("projects.title"), projectsPath(lang)],
      [p.title, path],
    ]),
  ];
  const hash = `#/projects/${p.slug}`;
  const body = `${siteHeader(lang, { active: "projects", otherHref: projectPath(other(lang), p.slug), appHash: hash, subtleBlog })}
    <main id="main-content" tabindex="-1">
      <article>
        <p class="meta">${p.role ? `<span>${escapeHtml(p.role)}</span>` : ""}<span>${digits(timeline, lang)}</span><span>${t(`status.${p.status}`)}</span><span>${l.by}</span></p>
        <h1>${escapeHtml(p.title)}</h1>
        <p class="lede">${escapeHtml(p.tagline)}</p>
        ${p.outcome ? `<p class="workflow" style="margin-top:0"><strong>${l.outcome}:</strong> ${escapeHtml(p.outcome)}</p>` : ""}
        <p class="btns">
          ${p.links.map((x, i) => `<a class="btn${i === 0 ? " primary" : ""}" href="${x.href}" target="_blank" rel="noopener">${escapeHtml(x.label)} ↗</a>`).join("\n          ")}
          ${p.privateSource ? `<span class="btn" aria-disabled="true">🔒 ${t("projects.private")}</span>` : ""}
          <a class="btn" href="${base(lang)}/${hash}">${l.openInDesktop}</a>
        </p>
        <img class="cover" src="${p.thumbnail}" alt="${escapeHtml(`${p.title}: ${p.captions?.[0] ?? p.tagline}`)}" width="1440" height="900" fetchpriority="high" style="margin-top:28px">

        <dl class="facts">
          <div><dt>${t("projects.type")}</dt><dd>${escapeHtml(p.kind)}</dd></div>
          ${p.role ? `<div><dt>${l.role}</dt><dd>${escapeHtml(p.role)}</dd></div>` : ""}
          <div><dt>${l.timeline}</dt><dd>${digits(timeline, lang)}</dd></div>
          <div><dt>${l.linkStatus}</dt><dd>${t(`status.${p.status}`)}</dd></div>
          <div><dt>${l.lastChecked}</dt><dd>${p.lastChecked ? digits(p.lastChecked, lang) : l.notChecked}</dd></div>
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

// ── Contact ───────────────────────────────────────────────────────────────

const renderContact = (data, lang, subtleBlog) => {
  const c = localize(data, lang);
  const l = L[lang];
  const { profile } = c;
  const path = contactPath(lang);
  const graph = [
    {
      "@type": "ContactPage",
      "@id": `${SITE}${path}#page`,
      url: SITE + path,
      name: l.contactTitle,
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
    },
    personLd(data.profile, data.socials, lang),
    breadcrumbLd([
      [l.home, `${base(lang)}/`],
      [l.contact, path],
    ]),
  ];
  const body = `${siteHeader(lang, { active: "contact", otherHref: contactPath(other(lang)), appHash: "#/contact", subtleBlog })}
    <main id="main-content" tabindex="-1" class="narrow">
      <h1>${l.contact}</h1>
      <p class="lede">${escapeHtml(profile.availability)}</p>
      <p class="workflow" style="margin-top:0"><strong>${escapeHtml(profile.location)}</strong><br>${escapeHtml(profile.remoteNote)}</p>

      <div class="contact-card">
        <dl class="contact-grid">
          <div><dt>${l.emailLabel}</dt><dd><a href="mailto:${profile.email}" dir="ltr">${profile.email}</a></dd></div>
          <div><dt>${l.phoneLabel}</dt><dd><a href="${profile.phoneHref}" dir="ltr">${profile.phone}</a></dd></div>
          ${data.socials
            .filter((s) => s.href.startsWith("https://"))
            .map((s) => `<div><dt>${escapeHtml(s.label)}</dt><dd><a href="${s.href}" rel="me noopener" target="_blank" dir="ltr">${escapeHtml(s.handle)} ↗</a></dd></div>`)
            .join("\n          ")}
        </dl>
      </div>

      <p class="btns">
        <a class="btn primary" href="mailto:${profile.email}">${l.email}</a>
        <a class="btn" href="${lang === "fa" ? profile.resumeFaUrl : profile.resumeUrl}">${l.resume}</a>
        <a class="btn" href="${profile.resumeOnePageUrl}">${l.resumeOnePage}</a>
        <a class="btn" href="${base(lang)}/#/contact">${l.openMail}</a>
      </p>
    </main>
${siteFooter(lang, profile, data.socials, "#/contact")}`;
  return page({
    lang,
    title: l.contactTitle,
    description: l.contactDesc,
    path,
    alternates: { en: contactPath("en"), fa: contactPath("fa") },
    image: "/og-image.png",
    head: jsonLd(graph),
    body,
  });
};

// Output path → contents, plus the sitemap entries for them.
export const sitePages = (data, posts) => {
  const files = {};
  const urls = [];
  const today = new Date().toISOString().slice(0, 10);
  const subtleBlog = posts.length < 3;
  const pair = (fn) => ({ en: fn("en"), fa: fn("fa") });
  for (const lang of LANGS) {
    const visible = posts.filter((p) => pickVersion(p, lang));
    files[`${aboutPath(lang).slice(1)}index.html`] = renderAbout(data, lang, visible, subtleBlog);
    urls.push({ path: aboutPath(lang), alternates: pair(aboutPath), lastmod: today, priority: 0.9, images: [data.profile.photo] });
    files[`${projectsPath(lang).slice(1)}index.html`] = renderProjects(data, lang, subtleBlog);
    urls.push({ path: projectsPath(lang), alternates: pair(projectsPath), lastmod: today, priority: 0.8 });
    files[`${contactPath(lang).slice(1)}index.html`] = renderContact(data, lang, subtleBlog);
    urls.push({ path: contactPath(lang), alternates: pair(contactPath), lastmod: today, priority: 0.8 });
    data.projects.forEach((p, i) => {
      files[`${projectPath(lang, p.slug).slice(1)}index.html`] = renderProject(data, lang, i, subtleBlog);
      urls.push({
        path: projectPath(lang, p.slug),
        alternates: pair((l) => projectPath(l, p.slug)),
        lastmod: p.lastChecked ?? today,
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

// sitemap.xml with hreflang alternates, lastmod and images.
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
