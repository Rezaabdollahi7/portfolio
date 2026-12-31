---
title: Persian-first software is a product decision, not a translation
date: 2026-12-30
summary: Why RTL layouts, native Jalali dates, Persian numerals, Toman formatting and SMS workflows belong in the data model — not pasted on later.
tags: [product, persian-first, rtl]
---

Most software sold to Iranian businesses is an English product with Persian labels pasted on. The layout still thinks left-to-right, dates are Gregorian with a Jalali converter bolted on, numbers fight the font, and "notifications" mean email in a market where SMS and messaging apps are how people actually communicate.

Building Persian-first means deciding these things at the data-model level: Jalali dates stored and displayed natively, RTL layout as the default rather than a mirrored afterthought, Persian numerals where users expect them, Toman amounts formatted the way shopkeepers write them, and SMS as a first-class channel with its own wallet and delivery tracking.

It also means respecting small typographic details — like the ZWNJ (نیم‌فاصله) in words such as پروژه‌ها and نرم‌افزار. Users may not name the rule, but they feel the difference between software made for them and software translated at them.

That is the niche I build in: full-stack products where Persian is the native language of the interface, the data and the business logic — with English available, not assumed.
