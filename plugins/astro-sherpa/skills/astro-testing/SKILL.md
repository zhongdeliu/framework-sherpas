---
name: astro-testing
description: Astro testing expert. Use to set up or fix tests in an Astro project — astro check for type and template diagnostics, Vitest with getViteConfig, the experimental Container API for .astro components and endpoints (renderToString, renderToResponse, loadRenderers, container-renderer entrypoints), framework island tests with Testing Library, content schema and loader tests, and Playwright E2E against astro build + astro preview (islands, server islands, ClientRouter, actions, i18n, SEO, a11y, links). Also for CI test stages and review of test quality in Astro repos.
---

# astro-testing — Astro Testing

## Step 0 — Context
Astro version, adapter (does it support `astro preview`?), UI frameworks, existing runners (`vitest`, `@playwright/test`, Cypress),
`astro check` setup (`@astrojs/check` + **TypeScript 6** — as of Nov 2026 `astro check` refuses TS 7.0 and announces its deprecation;
experimental TS 7.1+ path: `@astrojs/ts-content-mapper` with `tsc --noEmit --runExternalCode`), tsconfig preset, CI stages. Write tests in the project's existing
style and tools; don't introduce a second runner for the same role.

## Workflow A — Strategy
1. Risks per area: content (schemas, rendering), islands (interaction), server (actions, endpoints, auth), routing/i18n, SEO, a11y.
2. Cheapest layer per risk (`references/unit-container.md` table): `astro check` + build catch types/schemas/invalid HTML for free;
   Vitest for logic; Container API for `.astro` logic; Playwright for journeys, islands and auth.
3. Output a short strategy + config snippets; generic strategy/methods → `web-testing`.

## Workflow B — Set up
1. `astro check` script and CI step (`astro check --minimumFailingSeverity warning` if the team wants stricter gates).
2. `vitest.config.ts` with `getViteConfig()`; Testing Library + jsdom/happy-dom for islands.
3. Container API helper (one file) for `.astro` components and endpoints, with renderers from `container-renderer` entrypoints.
4. Playwright with `webServer` on `npm run preview` (or the adapter's server), `baseURL`, axe, and the Astro-specific checks in
   `references/e2e-preview.md`.
5. Run the tests and iterate until green; report what's covered and what isn't.

## Workflow C — Write tests for a change
- Component with logic → Container API test asserting text/attributes; island → Testing Library behavior test.
- New action/endpoint → domain-function unit test + E2E (or `request`) test for validation errors and **unauthorized access**.
- New collection/loader → schema `safeParse` tests for valid/invalid fixtures.
- New page/template → E2E smoke (status, title, key content), axe, SEO head.

## Workflow D — Review test quality
Behavior over markup snapshots; no `.only`/`.skip`; no hard waits; E2E runs on a build, not dev; actions tested for authz;
Container API usage wrapped (experimental); flaky triage per `web-testing`. Report with severity + `file:line` + fix.

## Guardrails
- Don't call the Container API stable — pin Astro and centralize its use.
- Never point E2E at production data or run destructive tests against shared environments without explicit approval.

## Hand-offs
Test strategy, Playwright patterns, visual tests, BDD → `web-testing`. Performance tests → `astro-performance` / `web-performance`.
If a skill isn't installed, apply general testing practice.

## References
- `references/unit-container.md` — Vitest + `getViteConfig()`, Container API (options, renderers, endpoints), what to test where.
- `references/e2e-preview.md` — Playwright against preview/adapter output, agent background mode, Astro-specific E2E checks, CI order.
