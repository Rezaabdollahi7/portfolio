import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowLeft, ArrowRight, ArrowUpRight, Link2, Rss } from "lucide-react";
import { content } from "virtual:blog/content";
import WindowHeader from "../components/window/WindowHeader";
import { useWindowContext } from "../components/window/WindowContext";
import useUiStore from "#store/ui";
import { blogTags, getPostMeta, localizedPosts, postUrl, SITE } from "../lib/blog";
import { openFromHash } from "../hooks/useDeepLink";
import { formatDate, useLocale, useT } from "../i18n";
import { useBackLayer } from "../hooks/useBackLayer";

const LANG_NAME = { en: "English", fa: "فارسی" };

const postDate = (iso, locale) =>
  formatDate(new Date(`${iso}T00:00:00Z`), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }, locale);

const Meta = ({ post, locale, showLanguage }) => {
  const t = useT();
  return (
    <p className="eyebrow blog-meta">
      <time dateTime={post.date}>{postDate(post.date, locale)}</time>
      <span aria-hidden="true">·</span>
      <span>{t("blog.minutes", { n: post.minutes })}</span>
      {showLanguage && (
        <span className="blog-badge" lang={post.lang}>
          {LANG_NAME[post.lang]}
        </span>
      )}
      {post.draft && <span className="blog-badge is-draft">{t("blog.draft")}</span>}
    </p>
  );
};

const BlogIndex = ({ posts, locale, onOpen }) => {
  const t = useT();
  const [tag, setTag] = useState("all");
  const tags = useMemo(() => blogTags(posts.filter((p) => p.lang === locale)), [posts, locale]);
  const shown = tag === "all" ? posts : posts.filter((p) => p.tags.includes(tag));

  return (
    <div className="page blog-index">
      <header className="page-hero">
        <p className="eyebrow">
          {posts.length === 1 ? t("blog.eyebrowOne") : t("blog.eyebrow", { count: posts.length })}
        </p>
        <h1 className="page-title">{t("blog.title")}</h1>
        <p className="page-lede">{t("blog.lede")}</p>
      </header>

      {tags.length > 1 && (
        <div className="segmented blog-tags" role="tablist" aria-label={t("blog.filter")}>
          {["all", ...tags].map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              className="segmented-item"
              aria-selected={tag === id}
              onClick={() => setTag(id)}
            >
              {id === "all" ? t("blog.all") : id}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="blog-empty">{t("blog.empty")}</p>
      ) : (
        <ul className="blog-list">
          {shown.map((post, i) => (
            <li key={post.slug}>
              <button
                type="button"
                className={clsx("blog-item", i === 0 && tag === "all" && post.cover && "is-featured")}
                onClick={() => onOpen(post.slug)}
                lang={post.lang}
                dir={post.lang === "fa" ? "rtl" : "ltr"}
              >
                {i === 0 && tag === "all" && post.cover && (
                  <span className="blog-item-cover">
                    <img src={post.cover} alt="" decoding="async" />
                  </span>
                )}
                <Meta post={post} locale={locale} showLanguage={post.lang !== locale} />
                <span className="blog-item-title">
                  {post.title}
                  <ArrowRight aria-hidden="true" className="rtl-flip" />
                </span>
                {post.summary && (
                  <span className="blog-item-summary">{post.summary}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="blog-feeds">
        <a href={`${SITE}${locale === "fa" ? "/fa" : ""}/blog/`} target="_blank" rel="noopener noreferrer">
          {t("blog.allAsPage")}
          <ArrowUpRight aria-hidden="true" className="rtl-flip" />
        </a>
        <a href={`${locale === "fa" ? "/fa" : ""}/blog/rss.xml`} target="_blank" rel="noopener noreferrer">
          <Rss aria-hidden="true" /> RSS
        </a>
      </p>
    </div>
  );
};

const BlogPost = ({ slug, lang, locale, posts, onBack, onOpen, onLanguage }) => {
  const t = useT();
  const showToast = useUiStore((s) => s.showToast);
  const meta = getPostMeta(slug);
  const post = meta.versions[lang] ?? meta.versions[locale] ?? Object.values(meta.versions)[0];
  const alternate = Object.values(meta.versions).find((v) => v.lang !== post.lang);
  const html = content[slug]?.[post.lang]?.html ?? "";
  const index = posts.findIndex((p) => p.slug === slug);
  const next = posts.length > 1 ? posts[(index + 1) % posts.length] : null;
  const url = postUrl(slug, post.lang);
  const dir = post.lang === "fa" ? "rtl" : "ltr";

  // Links inside a post: other windows and posts open here, without a reload.
  const onProseClick = (e) => {
    const a = e.target.closest("a");
    const href = a?.getAttribute("href");
    if (!href || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const app = /^(?:\/fa)?\/#(\/.*)$/.exec(href);
    const page = /^(?:\/fa)?\/blog\/([a-z0-9-]+)\/?$/.exec(href);
    if (page && getPostMeta(page[1])) {
      e.preventDefault();
      onOpen(page[1]);
    } else if (app) {
      e.preventDefault();
      openFromHash(`#${app[1]}`);
    }
  };

  const share = async () => {
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: post.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast(t("toast.linkCopied"));
      }
    } catch {
      /* dismissed */
    }
  };

  return (
    <article className="page blog-post" lang={post.lang} dir={dir}>
      <button type="button" className="back-link" onClick={onBack} dir={locale === "fa" ? "rtl" : "ltr"}>
        <ArrowLeft aria-hidden="true" className="rtl-flip" /> {t("blog.allPosts")}
      </button>

      <header className="blog-post-hero">
        <Meta post={post} locale={locale} showLanguage={false} />
        <h1 className="page-title">{post.title}</h1>
        {post.summary && <p className="page-lede">{post.summary}</p>}
      </header>

      {post.cover && (
        <img className="blog-cover" src={post.cover} alt={post.coverAlt} decoding="async" width="1600" height="900" />
      )}

      <div className="blog-prose" onClick={onProseClick} dangerouslySetInnerHTML={{ __html: html }} />

      {post.tags.length > 0 && (
        <ul className="chips blog-post-tags">
          {post.tags.map((tag) => (
            <li key={tag} className="chip">
              {tag}
            </li>
          ))}
        </ul>
      )}

      <div className="blog-actions" dir={locale === "fa" ? "rtl" : "ltr"}>
        <button type="button" className="btn btn-secondary" onClick={share}>
          <Link2 aria-hidden="true" /> {t("blog.share")}
        </button>
        <a className="btn btn-secondary" href={url} target="_blank" rel="noopener noreferrer">
          {t("blog.openPage")}
          <ArrowUpRight aria-hidden="true" className="rtl-flip" />
        </a>
        {alternate && (
          <button
            type="button"
            className="btn btn-secondary"
            lang={alternate.lang}
            onClick={() => onLanguage(alternate.lang)}
          >
            {alternate.lang === "fa" ? "فارسی" : "Read in English"}
          </button>
        )}
      </div>

      {next && next.slug !== slug && (
        <button type="button" className="next-project" onClick={() => onOpen(next.slug)} dir={locale === "fa" ? "rtl" : "ltr"}>
          <span className="eyebrow">{t("blog.next")}</span>
          <span className="next-project-title" lang={next.lang}>
            {next.title}
            <ArrowRight aria-hidden="true" className="rtl-flip" />
          </span>
          {next.summary && (
            <span className="next-project-tagline" lang={next.lang}>
              {next.summary}
            </span>
          )}
        </button>
      )}
    </article>
  );
};

const Blog = ({ data, openCount }) => {
  const { isMobile, isVisible } = useWindowContext();
  const t = useT();
  const locale = useLocale();
  const posts = useMemo(() => localizedPosts(locale), [locale]);
  const [slug, setSlug] = useState(() => (data?.slug && getPostMeta(data.slug) ? data.slug : null));
  // A language picked with "Read in English / فارسی" for the open post.
  const [lang, setLang] = useState(null);
  const scrollRef = useRef(null);

  const open = (next) => {
    setSlug(next);
    setLang(null);
  };

  // Opened again from elsewhere (Spotlight, a deep link, the Terminal).
  const [handled, setHandled] = useState(openCount);
  if (openCount !== handled) {
    setHandled(openCount);
    if (data?.slug && getPostMeta(data.slug)) open(data.slug);
    else if (data?.home) open(null);
  }

  // Scroll to the top on navigation, and mirror the page in the URL hash.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    const hash = slug ? `#/blog/${slug}` : "#/blog";
    if (window.location.hash !== hash) window.history.replaceState(window.history.state, "", hash);
  }, [slug, lang]);

  useBackLayer(slug !== null, () => open(null), { enabled: isMobile && isVisible });

  return (
    <>
      <WindowHeader
        title={isMobile && slug ? "" : t("blog.title")}
        backLabel={isMobile && slug ? t("blog.title") : undefined}
        onBack={isMobile && slug ? () => open(null) : undefined}
        className="blog-header"
      />
      <div ref={scrollRef} className="window-body blog-body @container">
        {slug ? (
          <BlogPost
            key={`${slug}:${lang}`}
            slug={slug}
            lang={lang}
            locale={locale}
            posts={posts}
            onBack={() => open(null)}
            onOpen={open}
            onLanguage={setLang}
          />
        ) : (
          <BlogIndex posts={posts} locale={locale} onOpen={open} />
        )}
      </div>
    </>
  );
};

export default Blog;
