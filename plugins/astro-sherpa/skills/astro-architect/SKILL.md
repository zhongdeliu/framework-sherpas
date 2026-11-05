---
name: astro-architect
description: Design or evaluate the architecture of Astro sites. Use to decide whether Astro fits (content-driven vs app-like), lay out the project structure (pages, layouts, components, content, lib, reserved files like src/fetch.ts, src/middleware.ts, src/actions), choose the rendering strategy per route (prerender, on-demand with an adapter, server islands, route caching, live collections), decide MPA vs ClientRouter, set up prefetch and i18n routing, plan monorepos, or write ADRs for Astro decisions.
---

# astro-architect — Astro Architecture

Goal: the simplest site architecture that ships the least JavaScript and does the least per-request work the requirements allow.

## Step 0 — Context
Read `package.json` (Astro version, integrations, adapter), `astro.config.*` (`output`, `adapter`, `site`, `i18n`, `prefetch`,
`cache`), the `src/` tree (2–3 levels), reserved files (`content.config.ts`, `live.config.ts`, `fetch.ts`, `middleware.ts`,
`actions/`). Ask (or infer) the drivers: content vs app share, personalization, SEO, content sources (Markdown, CMS, APIs), team
size, hosting constraints (Node vs edge). Existing structure wins unless it causes real pain — propose evolutionary steps.

## Workflows
### A. Fit check & new site structure
1. Run the fit check in `references/rendering-strategy.md`. If the product is mostly an app, say so plainly.
2. Lay out folders from `references/project-structure.md`: thin pages, layouts own the shell, `lib/` for data access, islands separate.
3. Decide content sources and collections (deep dive → `astro-content`).
4. Decide rendering per route group with the decision rules; list which routes need an adapter.
5. Navigation: MPA by default, `<ClientRouter />` only for a concrete need; prefetch strategy; i18n routing if multilingual
   (`references/navigation-i18n.md`).
6. Deliver: folder tree, route map with rendering strategy per group, adapter choice, ADRs for significant choices.

### B. Evaluate an existing site
1. Map routes and their rendering (`prerender` exports, `output`), islands per page and their directives, data fetching locations.
2. Flag: on-demand routes without a request need, whole pages made dynamic for one widget (→ server island), heavy islands
   for static content, framework sprawl, data access in pages/components instead of `lib/` or collections, outdated idioms.
3. Report strengths, issues with file evidence, and an incremental path.

### C. Scaling the build
Large static sites: measure with `astro build --timings`, then consider experimental `incrementalBuild`/`parallelPrerender`
and chunked `collectionStorage` — with the experimental caveat — before moving content on-demand.

## Output format
**Recommendation** (1 paragraph) → **Structure** (tree) → **Route map** (route group → strategy → why) → **Trade-offs / risks** →
**Next steps**.

## Guardrails
- Don't turn a content site into an SPA via `<ClientRouter />` + `client:load` everywhere.
- On-demand pages and server islands need an adapter — call it out before recommending them.
- Frontend authorization is UX; enforce in actions/endpoints/middleware on the server.

## Hand-offs
Pattern catalog, workspace models, C4/arc42/ADR templates → `web-architecture`. Islands detail → `astro-islands`; content →
`astro-content`; server features → `astro-server`. If a skill isn't installed, apply general architecture practice.

## References
- `references/rendering-strategy.md` — fit check, per-route options, decision rules, adapters, build scale.
- `references/project-structure.md` — reserved files, reserved URL prefixes, recommended layout, components/layouts, monorepo.
- `references/navigation-i18n.md` — MPA vs ClientRouter, view-transition lifecycle, prefetch, i18n routing.
