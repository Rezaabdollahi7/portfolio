// Everything the site serves besides the desktop app itself:
//   • the blog (Markdown in blog/posts/ → two virtual modules for the Blog app
//     and the Terminal, plus /blog/ pages and RSS feeds),
//   • crawlable /about/ and /projects/<slug>/ pages built from src/constants,
//   • sitemap.xml with every page, its language alternates and images,
//   • the Person / WebSite JSON-LD in index.html and fa/index.html.
// The desktop's #/ routes can't be indexed by search engines; these pages can.
// In development all of it is served by the dev server too.

import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { blogFiles, contentModule, listModule, loadPosts } from "./lib/blog.js";
import { SITE } from "./lib/html.js";
import { homeJsonLd, sitemap, sitePages } from "./lib/pages.js";

const LIST_ID = "virtual:blog";
const CONTENT_ID = "virtual:blog/content";
const resolved = (id) => `\0${id}`;

// Plain ESM data modules shared with the app (no aliases, no JSX).
const DATA = ["src/constants/profile.js", "src/constants/projects.js", "src/constants/projects.fa.js", "src/i18n/ui.js"];

const loadData = async (root) => {
  const stamp = Date.now();
  const mods = await Promise.all(DATA.map((f) => import(`${pathToFileURL(resolve(root, f)).href}?t=${stamp}`)));
  return Object.assign({}, ...mods);
};

const TYPES = { ".xml": "application/xml; charset=utf-8", ".html": "text/html; charset=utf-8" };

export default function site({ postsDir = "blog/posts" } = {}) {
  let root = process.cwd();
  let outDir = "dist";
  let isBuild = false;
  const dir = () => resolve(root, postsDir);
  const posts = () => loadPosts(dir(), { includeDrafts: !isBuild });

  const build = async () => {
    const list = posts();
    const data = await loadData(root);
    const site = { profile: data.profile, socials: data.socials };
    const blog = blogFiles(list, site);
    const pages = sitePages(data, list);
    const today = new Date().toISOString().slice(0, 10);
    const home = [
      { path: "/", alternates: { en: "/", fa: "/fa/" }, lastmod: today, priority: 1, images: [data.profile.photo] },
      { path: "/fa/", alternates: { en: "/", fa: "/fa/" }, lastmod: today, priority: 1, images: [data.profile.photo] },
    ];
    return {
      ...blog.files,
      ...pages.files,
      "sitemap.xml": sitemap([...home, ...pages.urls, ...blog.urls]),
    };
  };

  return {
    name: "portfolio-site",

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
      const list = posts();
      // `vite build --watch` rebuilds when a post changes (dev uses the watcher below).
      if (isBuild && existsSync(dir())) {
        for (const name of readdirSync(dir())) this.addWatchFile(join(dir(), name));
      }
      return id === resolved(LIST_ID) ? listModule(list) : contentModule(list);
    },

    // The structured data on the two desktop entry pages comes from the same
    // profile data as everything else, so it never drifts.
    async transformIndexHtml(html, ctx) {
      if (!html.includes("<!-- site:jsonld -->")) return html;
      const lang = /(^|\/)fa\/index\.html$/.test(ctx.filename ?? ctx.path ?? "") ? "fa" : "en";
      const data = await loadData(root);
      return html.replace("<!-- site:jsonld -->", homeJsonLd(data, lang));
    },

    configureServer(server) {
      server.watcher.add(dir());
      const refresh = (file) => {
        if (!file.startsWith(dir())) return;
        for (const id of [LIST_ID, CONTENT_ID]) {
          const mod = server.moduleGraph.getModuleById(resolved(id));
          if (mod) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", refresh);
      server.watcher.on("change", refresh);
      server.watcher.on("unlink", refresh);

      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? "").split("?")[0];
        if (/^\/en\/?$/.test(path)) {
          res.statusCode = 301;
          res.setHeader("Location", "/");
          return res.end();
        }
        const removed = /^(\/fa)?\/projects\/(siemanage|dashstack|siemenspart|maliko)\/?$/.exec(path);
        if (removed) {
          res.statusCode = 301;
          res.setHeader("Location", `${removed[1] ?? ""}/projects/`);
          return res.end();
        }
        if (!/^(\/fa)?\/(blog|about|projects|contact)(\/|$)|^\/sitemap\.xml$/.test(path)) return next();
        let files;
        try {
          files = await build();
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          return res.end(String(err.stack ?? err));
        }
        let key = path.replace(/^\//, "");
        if (!/\.(xml|html)$/.test(key)) key = `${key.replace(/\/?$/, "/")}index.html`;
        const body = files[key];
        if (!body) return next();
        res.setHeader("Content-Type", TYPES[key.slice(key.lastIndexOf("."))]);
        res.end(body);
      });
    },

    async closeBundle() {
      if (!isBuild) return;
      const files = await build();
      for (const [file, body] of Object.entries(files)) {
        const target = join(outDir, file);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, body);
      }
      this.info?.(`wrote ${Object.keys(files).length} static files for ${SITE}`);
    },
  };
}
