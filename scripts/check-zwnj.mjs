#!/usr/bin/env node
// Checks Persian text across source, blog, and HTML files for missing ZWNJ
// (نیم‌فاصله, U+200C) — catching both collapsed forms (e.g. پروژهها, فولاستک)
// and space-separated forms (e.g. پروژه ها, فول استک, می سازم).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ZWNJ = "\u200c";

const TARGETS = [
  "index.html",
  "fa/index.html",
  "src/i18n/ui.js",
  "src/i18n/useApplyLocale.js",
  "src/constants/profile.js",
  "src/constants/notes.js",
  "src/constants/projects.fa.js",
  "src/constants/finder.js",
  "src/constants/apps.js",
  "plugins/lib/html.js",
  "plugins/lib/pages.js",
  "plugins/lib/blog.js",
];

if (existsSync("blog/posts")) {
  for (const name of readdirSync("blog/posts")) {
    if (name.endsWith(".fa.md")) TARGETS.push(join("blog/posts", name));
  }
}

// Each entry: [regex, suggested replacement]. Use word-boundary-safe Persian checks.
const RULES = [
  // Common tech/compound words (collapsed or space-separated)
  [/فول[\s]?استک/gu, `فول${ZWNJ}استک`],
  [/نرم[\s]?افزار/gu, `نرم${ZWNJ}افزار`],
  [/وب[\s]?سایت/gu, `وب${ZWNJ}سایت`],
  [/وب[\s]?اپ/gu, `وب${ZWNJ}اپ`],
  [/بک[\s]?اند/gu, `بک${ZWNJ}اند`],
  [/فرانت[\s]?اند/gu, `فرانت${ZWNJ}اند`],
  [/متن[\s]?باز/gu, `متن${ZWNJ}باز`],
  [/تمام[\s]?وقت/gu, `تمام${ZWNJ}وقت`],
  [/راست[\s]?به[\s]?چپ/gu, `راست${ZWNJ}به${ZWNJ}چپ`],
  [/چپ[\s]?به[\s]?راست/gu, `چپ${ZWNJ}به${ZWNJ}راست`],
  [/فارسی[\s]?محور/gu, `فارسی${ZWNJ}محور`],
  [/فارسی[\s]?زبان/gu, `فارسی${ZWNJ}زبان`],
  [/عامل[\s]?محور/gu, `عامل${ZWNJ}محور`],
  [/ثبت[\s]?نام/gu, `ثبت${ZWNJ}نام`],
  [/یک[\s]?بارمصرف/gu, `یک${ZWNJ}بارمصرف`],
  [/صفحه[\s]?کلید/gu, `صفحه${ZWNJ}کلید`],
  [/توسعه[\s]?دهنده/gu, `توسعه${ZWNJ}دهنده`],
  [/پخش[\s]?کننده/gu, `پخش${ZWNJ}کننده`],
  [/نمایش[\s]?دهنده/gu, `نمایش${ZWNJ}دهنده`],
  [/مقیاس[\s]?پذیر/gu, `مقیاس${ZWNJ}پذیر`],
  [/واکنش[\s]?گرا/gu, `واکنش${ZWNJ}گرا`],
  [/درباره[\s]?ی(?=\s|$|[.,،:؛!?])/gu, `درباره${ZWNJ}ی`],
  [/برنامه[\s]?ی(?=\s|$|[.,،:؛!?])/gu, `برنامه${ZWNJ}ی`],
  [/پروژه[\s]?ی(?=\s|$|[.,،:؛!?])/gu, `پروژه${ZWNJ}ی`],
  [/ساده[\s]?سازی/gu, `ساده${ZWNJ}سازی`],
  [/بهینه[\s]?سازی/gu, `بهینه${ZWNJ}سازی`],
  [/پیاده[\s]?سازی/gu, `پیاده${ZWNJ}سازی`],
  [/ایزوله[\s]?سازی/gu, `ایزوله${ZWNJ}سازی`],
  [/ذخیره[\s]?سازی/gu, `ذخیره${ZWNJ}سازی`],
  [/کمینه[\s]?سازی/gu, `کمینه${ZWNJ}سازی`],
  [/فصل[\s]?بندی/gu, `فصل${ZWNJ}بندی`],
  [/زمان[\s]?بندی/gu, `زمان${ZWNJ}بندی`],
  [/شماره[\s]?گذاری/gu, `شماره${ZWNJ}گذاری`],
  [/رنگ[\s]?بندی/gu, `رنگ${ZWNJ}بندی`],
  [/به[\s]?صورت/gu, `به${ZWNJ}صورت`],
  [/به[\s]?عنوان/gu, `به${ZWNJ}عنوان`],
  [/به[\s]?جای/gu, `به${ZWNJ}جای`],
  [/به[\s]?زودی/gu, `به${ZWNJ}زودی`],
  [/به[\s]?روزرسانی/gu, `به${ZWNJ}روزرسانی`],
  [/می[\s]+(?:سازم|سازد|سازند|سازیم|شود|شوند|کنم|کند|کنند|کنیم|گیرم|گیرد|گیرند|دهم|دهد|دهند|دهیم|آید|آیند|آیم|خوانم|خواند|خوانند|نویسم|نویسد|نویسند|رویم|رود|روند|رسد|رسند|ماند|مانند|بینم|بیند|بینند|گوید|گویند|ببرد|برود|رود|توان|تواند|توانند|باشد|باشند|گذارم|گذارد|پذیرد|فروشد|فروشند)/gu, `می${ZWNJ}...`],
  [/نمی[\s]+(?:سازم|سازد|سازند|شود|شوند|کنم|کند|کنند|گیرم|گیرد|دهم|دهد|آید|آیند|خواند|نویسد|رود|روند|رسد|ماند|بیند|توان|تواند|خواهد|خواهند|فروشد|برود|باشد)/gu, `نمی${ZWNJ}...`],
  [/(?:پروژه|برنامه|داده|صفحه|پنجره|دکمه|واژه|نکته|نوشته|کامیت|تغییر|تست|فایل|گزینه|قابلیت|تصویر|آهنگ|یادداشت|تعمیرگاه|کاربر|مدل|ابزار|خطا|فاکتور|سفارش|درخواست|نشست|کلید|رنگ|پوسته|لینک|کد|سؤال|رویداد|ویژگی|بخش|مشتری|اپلیکیشن)[\s]+ها(?:ی|یی)?(?=\s|$|[.,،:؛!?»)"'\]])/gu, `...${ZWNJ}ها`],
  [/(?:پروژه|برنامه|داده|صفحه|پنجره|دکمه|واژه|نکته|نوشته|کامیت|اپلیکیشن|یادداشت|تعمیرگاه|تصویر|آهنگ|گزینه|لینک|بخش|فایل)ها(?:ی|یی)?(?=\s|$|[.,،:؛!?»)"'\]])/gu, `...${ZWNJ}ها`],
  // Collapsed forms that definitely lack ZWNJ
  [/می(?:سازم|سازد|سازند|شود|شوند|کنم|کند|کنند|کنیم|گیرم|گیرد|دهم|دهد|دهند|آید|آیند|خواند|نویسم|نویسد|رسد|رسند|ماند|بیند|بینند|تواند|توانند|فروشد|ببرد|گذارد)/gu, `می${ZWNJ}...`],
  [/نمی(?:شود|شوند|کند|کنند|دهد|دهند|آید|رود|رسد|توان|تواند|بیند|خواهد)/gu, `نمی${ZWNJ}...`],
  // Specific ezafe / suffix misses
  [/بی(?:صدا|پایان|وقفه)/gu, `بی${ZWNJ}...`],
  [/غیر(?:رسمی|فعال|مجاز)/gu, `غیر${ZWNJ}...`],
];

// Exclude legitimate words that match substrings accidentally (e.g., "امید" isn't in list, "کمینه" only with سازی).
const IGNORE_LINES = [
  /^\s*\/\//,
  /^\s*#/,
];

let issues = 0;

for (const file of TARGETS) {
  if (!existsSync(file)) continue;
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (IGNORE_LINES.some((re) => re.test(line))) return;
    // Skip URLs and Latin-only lines.
    if (!/[\u0600-\u06ff]/.test(line)) return;
    for (const [re, suggestion] of RULES) {
      re.lastIndex = 0;
      const matches = [...line.matchAll(re)];
      for (const m of matches) {
        const hit = m[0];
        if (hit.includes(ZWNJ)) continue;
        // Skip "غیرفعال", "غیررسمی", "بی‌صدا" nuances? Actually keep flagging missing ZWNJ.
        // Skip "برنامه" when followed by space + "ها" only? Rules already handle that.
        // Skip inside `href` or `https://`.
        const before = line.slice(Math.max(0, m.index - 8), m.index);
        if (/https?:|\/$/.test(before)) continue;
        // Skip Persian plural "ها" that follows a consonant legitimately like "مدلها" -> actually STILL needs ZWNJ!
        // Skip "می‌" when part of a word like "امنیت" / "درمیان" / "همین" / "زمین" / "کمینه" (not in alternation!).
        // Only check word boundary on start for می/نمی rules.
        if ((hit.startsWith("می") || hit.startsWith("نمی")) && m.index > 0 && /[\u0621-\u064a\u067e\u0686\u0698\u06af\u06a9\u06cc]/.test(line[m.index - 1])) {
          continue;
        }
        // Skip "ابزارها" / "ها" after non-silent-heh consonants if standard Persian allows attached "ها"?
        // Wait: Persian orthography (فرهنگستان / standard web typography) strongly prefers ZWNJ for ALL "ها" except short words like "آنها/اینها"!
        console.error(`${file}:${idx + 1}: "${hit}" → expected ZWNJ (${suggestion})`);
        issues += 1;
      }
    }
  });
}

if (issues > 0) {
  console.error(`\n[check-zwnj] Found ${issues} missing ZWNJ issue(s).`);
  process.exit(1);
}
console.log(`[check-zwnj] OK (${TARGETS.length} files checked, 0 issues).`);
