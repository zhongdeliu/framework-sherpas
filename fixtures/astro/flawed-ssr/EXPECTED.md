# flawed-ssr — seeded issues

A deliberately broken Astro 7.x source tree (no `node_modules`, never built) for checking the probes and findings of the `astro-sherpa`
`review` / `audit` playbooks (inline or via the `astro-reviewer` / `astro-auditor` agents). Every seeded issue below should be
found; anything else reported is either a real extra issue or a false positive to investigate. Secrets in `.env.example` are fake fixture values.

| # | Issue | Location | Rule |
|---|---|---|---|
| 1 | `set:html` with a query-string value | `src/components/Banner.astro`, `src/pages/index.astro` | AS-SEC-01 |
| 2 | `Astro.glob()` (removed 6.0) | `src/pages/index.astro` | AS-CNT-01 |
| 3 | `<ViewTransitions />` (removed 6.0) | `src/layouts/Base.astro` | AS-RND-07 |
| 4 | Legacy `src/content/config.ts` with `type: 'content'` | `src/content/config.ts` | AS-CNT-02 |
| 5 | `z` from `astro:content` | `src/content/config.ts` | AS-CNT-03 |
| 6 | `post.slug` + `post.render()` | `src/pages/blog/[slug].astro` | AS-CNT-02 |
| 7 | `getCollection()` without sort | `src/pages/blog/[slug].astro` | AS-CNT-04 (minor; order unused here — acceptable to skip) |
| 8 | `client:load` on a markup-only component | `src/pages/index.astro` (`Logo`) | AS-ISL-01 |
| 9 | `client:only` without framework value | `src/pages/index.astro` (`Counter`) | AS-ISL-03 |
| 10 | Function prop to a hydrated island | `src/pages/index.astro` (`onIncrement`) | AS-ISL-04 |
| 11 | `<script define:vars>` | `src/components/Banner.astro` | AS-ISL-09 |
| 12 | `DOMContentLoaded` under `<ClientRouter />` | `src/layouts/Shop.astro` | AS-ISL-09 |
| 13 | Plain `<img>` without alt | `src/components/Banner.astro` | AS-AST-01 / AS-A11Y-01 |
| 14 | `Astro.redirect()` inside a component | `src/components/Banner.astro` | AS-RND-03 |
| 15 | `is:global` style in a layout (acceptable in layouts — judge, don't auto-flag) | `src/layouts/Base.astro` | AS-STY-01 |
| 16 | Missing `lang` on `<html>` | `src/layouts/Base.astro` | AS-A11Y-01 |
| 17 | On-demand page without an adapter | `src/pages/account/index.astro`, `astro.config.mjs` | AS-RND-02 |
| 18 | Route cache on a personalized page | `src/pages/account/index.astro` | AS-SRV-06 |
| 19 | `getLiveEntry()` result used without checking `error` (and no `src/live.config.ts`) | `src/pages/account/index.astro` | AS-CNT-06 |
| 20 | Action without input schema and without authorization | `src/actions/index.ts` | AS-SRV-01, AS-SRV-02 |
| 21 | Pathname-prefix authorization in `src/fetch.ts` | `src/fetch.ts` | AS-SRV-04 |
| 22 | `context.locals` replaced | `src/middleware.ts` | AS-SRV-03 |
| 23 | Secret in a `PUBLIC_` variable | `.env.example` | AS-SEC-02 |
| 24 | Server-only env var read in a React island | `src/components/Counter.tsx` | AS-SEC-02 |
| 25 | `security.checkOrigin: false` | `astro.config.mjs` | AS-SEC-03 |
| 26 | Graduated flag `experimental.rustCompiler` (7.0) | `astro.config.mjs` | AS-RND-06 |
| 27 | Top-level `markdown.remarkPlugins` without `processor: unified()` on 7.x | `astro.config.mjs` | AS-CNT-07 |
| 28 | Legacy `@astrojs/tailwind` integration | `package.json` | AS-STY-03 |
| 29 | `site` not set | `astro.config.mjs` | AS-CNT-09 |
| 30 | `it.only` left in a test | `tests/unit/carts.test.ts` | AS-TEST-04 |
| 31 | `console.log` in a client handler | `src/pages/index.astro`, `src/layouts/Shop.astro` | AS-CMP (nit) |
