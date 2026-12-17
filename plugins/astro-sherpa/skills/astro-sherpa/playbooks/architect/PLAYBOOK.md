# Architect playbook — Astro Architecture

Goal: the simplest site architecture that ships the least JavaScript and does the least per-request work the requirements allow.

## Step 0 — Context
Read `package.json` (Astro version, integrations, adapter), `astro.config.*` (`output`, `adapter`, `site`, `i18n`, `prefetch`,
`cache`), the `src/` tree (2–3 levels), reserved files (`content.config.ts`, `live.config.ts`, `fetch.ts`, `middleware.ts`,
`actions/`). Ask (or infer) the drivers: content vs app share, personalization, SEO, content sources (Markdown, CMS, APIs), team
size, hosting constraints (Node vs edge). Existing structure wins unless it causes real pain — propose evolutionary steps.

## Workflows
### A. Fit check & new site structure
1. Run the fit check in `playbooks/architect/rendering-strategy.md`. If the product is mostly an app, say so plainly.
2. Lay out folders from `playbooks/architect/project-structure.md`: thin pages, layouts own the shell, `lib/` for data access, islands separate.
3. Decide content sources and collections (deep dive → the `content` playbook).
4. Decide rendering per route group with the decision rules; list which routes need an adapter.
5. Navigation: MPA by default, `<ClientRouter />` only for a concrete need; prefetch strategy; i18n routing if multilingual
   (`playbooks/architect/navigation-i18n.md`).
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
Pattern catalog, workspace models, C4/arc42/ADR templates → `web-sherpa` (architecture). Islands detail → the `islands` playbook; content →
the `content` playbook; server features → the `server` playbook. If `web-sherpa` isn't installed, apply general architecture practice.

## References
- `playbooks/architect/rendering-strategy.md` — fit check, per-route options, decision rules, adapters, build scale.
- `playbooks/architect/project-structure.md` — reserved files, reserved URL prefixes, recommended layout, components/layouts, monorepo.
- `playbooks/architect/navigation-i18n.md` — MPA vs ClientRouter, view-transition lifecycle, prefetch, i18n routing.
