#!/usr/bin/env node
// Verifies every active external/Live link in src/constants/projects.js and
// src/constants/profile.js. Fails with exit code 1 if any non-restricted live
// link returns HTTP >= 400 or fails to connect.
//
// Usage:
//   node scripts/check-links.mjs
//   node scripts/check-links.mjs --strict   # also fail on region-restricted URLs

import { projects, archive } from "../src/constants/projects.js";
import { experience, socials } from "../src/constants/profile.js";

const STRICT = process.argv.includes("--strict");
const TIMEOUT_MS = 10_000;

const targets = [];

for (const p of projects) {
  if (p.status === "Launching soon") {
    console.log(`[skip] ${p.title}: status is "Launching soon" (no live link checked)`);
    continue;
  }
  for (const l of p.links) {
    if (!/^https?:\/\//.test(l.href)) continue;
    targets.push({
      source: `project:${p.id}`,
      label: l.label,
      url: l.href,
      regionRestricted: Boolean(l.regionRestricted),
    });
  }
}

for (const a of archive) {
  if (a.live) targets.push({ source: `archive:${a.id}`, label: "Live", url: a.live, regionRestricted: false });
  if (a.source) targets.push({ source: `archive:${a.id}`, label: "Source", url: a.source, regionRestricted: false });
}

for (const e of experience) {
  if (e.companyUrl) targets.push({ source: `experience:${e.id}`, label: e.company, url: e.companyUrl, regionRestricted: false });
}

for (const s of socials) {
  if (/^https?:\/\//.test(s.href)) {
    targets.push({ source: `social:${s.id}`, label: s.label, url: s.href, regionRestricted: s.id === "telegram" });
  }
}

async function check(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    let res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "srezadev-link-check/1.0" },
    });
    if (res.status === 405 || res.status === 403) {
      res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; srezadev-link-check/1.0)" },
      });
    }
    return { ok: res.status >= 200 && res.status < 400, status: res.status };
  } catch (err) {
    return { ok: false, error: err?.name === "AbortError" ? "timeout" : String(err?.cause?.code || err?.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

let failures = 0;
let warnings = 0;

for (const t of targets) {
  const result = await check(t.url);
  if (result.ok) {
    console.log(`[OK   ${result.status}] ${t.source} -> ${t.url}`);
  } else {
    const detail = result.status ? `HTTP ${result.status}` : result.error;
    // LinkedIn routinely returns 999 to automated requests; warn unless strict.
    const isBotWall = /linkedin\.com/.test(t.url) && result.status === 999;
    if ((t.regionRestricted || isBotWall) && !STRICT) {
      console.warn(`[WARN ${detail}] ${t.source} (${t.regionRestricted ? "region-restricted/network" : "bot protection"}) -> ${t.url}`);
      warnings += 1;
    } else {
      console.error(`[FAIL ${detail}] ${t.source} -> ${t.url}`);
      failures += 1;
    }
  }
}

console.log(`\n[check-links] Checked ${targets.length} link(s): ${failures} failure(s), ${warnings} warning(s).`);
if (failures > 0) process.exit(1);
