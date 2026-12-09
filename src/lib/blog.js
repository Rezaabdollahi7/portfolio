// Blog posts, from blog/posts/*.md (see plugins/blog.js). This module holds
// titles and summaries only; the rendered posts load with the Blog app.
import { posts } from "virtual:blog";

export const SITE = "https://srezadev.ir";

const other = (lang) => (lang === "fa" ? "en" : "fa");

// Each post in the visitor's language when it has one, else in its own.
export const localizedPosts = (locale) =>
  posts.map((p) => {
    const post = p.versions[locale] ?? p.versions[other(locale)];
    return { ...post, slug: p.slug, alternate: p.versions[other(post.lang)] ?? null };
  });

export const getPostMeta = (slug) => posts.find((p) => p.slug === slug);

export const blogTags = (list) => [...new Set(list.flatMap((p) => p.tags))];

// The post's own static page (shareable, indexable).
export const postUrl = (slug, lang) => `${SITE}${lang === "fa" ? "/fa" : ""}/blog/${slug}/`;

export const blogSearchTerms = (slug) =>
  Object.values(getPostMeta(slug)?.versions ?? {})
    .flatMap((v) => [v.title, v.summary, ...v.tags])
    .join(" ");

export { posts };
