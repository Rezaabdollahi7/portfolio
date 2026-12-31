---
title: "Building Dofixo: from an internal tool to a multi-tenant SaaS"
date: 2026-12-29
summary: How a single-tenant internal repair tracker evolved into a double-isolated multi-tenant SaaS used by 100+ users across repair workshops.
tags: [dofixo, saas, postgresql]
draft: true
---

<!-- DRAFT HELD: Explicitly mentions Dofixo's origin at Siemenspart. Remove `draft: true` only after Reza confirms public permission (see Experience originConfirmed flag). -->

Dofixo did not start as a startup idea. It started as internal software I built while working at Siemenspart, where repair work needed tracking: which device came in, what stage it was at, what parts were used, and what the customer owed.

The first version was single-tenant and simple. The hard part came when other repair workshops wanted it too. Turning an internal tool into a multi-tenant SaaS meant rethinking everything around one question: how do I guarantee that one workshop can never see another workshop's data?

I enforced tenant isolation in two layers. The application resolves the workspace from a verified JWT and carries that context through the request, and PostgreSQL Row-Level Security enforces the same boundary in the database itself. If application code ever forgets a filter, the database still refuses to leak rows across tenants.

Around that core, Dofixo grew the things repair shops actually ask for: device intake with photos and acceptance numbers, customer status pages, inventory across warehouses, purchase/sale/repair invoices, staff roles where technicians never see money data, SMS notifications with a prepaid wallet, and encrypted nightly backups. It is Persian-first by design: right-to-left layout, Jalali dates, Persian numerals and Toman amounts are not translations added later — they are how the product was built from the start.

Today Dofixo has more than 100 users across mobile, laptop, home-appliance, board-repair, medical-equipment and auto-parts workshops. The lesson I keep relearning: in B2B software for small businesses, trust features — isolation, backups, roles, clear invoices — sell more than flashy features.
