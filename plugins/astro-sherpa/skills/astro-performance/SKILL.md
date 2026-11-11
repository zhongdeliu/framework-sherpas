---
name: astro-performance
description: Diagnose and improve Astro site performance. Use for slow pages or poor Core Web Vitals (LCP, INP, CLS) on Astro sites, too much JavaScript per page (islands, directives, framework runtimes), image optimization (Image, Picture, responsive layouts, remote images), the Fonts API, CSS inlining and script bundling, prefetch and ClientRouter costs, third-party scripts (Partytown), caching of static and on-demand output (route cache, ISR, CDN), and slow builds (astro build --timings, image variants, content loaders, experimental incremental builds and parallel prerendering).
---

# astro-performance — Astro Performance

Rule #1: **measure, change one thing, measure again** — on a production build (`astro build` + `astro preview` or the adapter's server).

## Step 0 — Context
Astro version, `output`/adapter, UI frameworks, island counts per page, `image` config (`layout`, `responsiveStyles`, domains),
`fonts` config, `prefetch`, `<ClientRouter />`, `build.inlineStylesheets`, hosting/CDN config, existing RUM/Lighthouse, and what
"slow" means (first load, navigation, interaction, build time).

## Workflow A — Diagnose a slow page
1. Numbers: field data if available; else Lighthouse (mobile) on the built site + a DevTools trace with CPU/network throttling.
   In agent sessions `astro preview` can run in the background (`astro preview --background`, `status`/`logs`/`stop`).
2. Map the symptom with `web-performance`, then the Astro causes table in `references/astro-performance.md`.
3. JS: count islands and directives per page, framework runtimes, props size; check which `_astro/*.js` chunks the page loads.
4. Media/fonts: LCP element, `<Image priority>`, dimensions, responsive layouts, Fonts API + preload.
5. Delivery: cache headers on `/_astro/*` and HTML, on-demand TTFB, route cache/ISR, `references/caching-delivery.md`.

## Workflow B — Fix (typical order)
1. Remove/downgrade directives; replace small islands with `<script>`; one framework.
2. `<Image>`/`<Picture>` with `priority` on the LCP image; responsive layouts with `responsiveStyles`.
3. Fonts API with optimized fallbacks; preload only above-the-fold fonts.
4. Third parties after content or in Partytown; deliberate prefetch strategy.
5. On-demand pages: cache shared responses (route cache/ISR), move personal bits to server islands, fetch in parallel.
Show diffs; state the expected metric impact and how to verify.

## Workflow C — Slow builds
`astro build --timings` → biggest phase first (`references/build-performance.md`): per-page fetches into loaders, fewer image
variants, cached `node_modules/.astro` in CI, `deferRender`; experimental incremental build / parallel prerender only with the caveat.

## Workflow D — Guard against regressions
Lighthouse CI on key templates, JS-per-page budget checked in review (`AS-PERF-01`), `--timings` artifact per build, RUM p75 alerts.
Templates and thresholds → `web-performance`.

## Guardrails
- Never measure on `astro dev` (no bundling/optimization; route cache off).
- Experimental flags are never a required fix; say so when suggesting them.

## Hand-offs
CWV targets, loading patterns, server/CDN tuning, Lighthouse CI/WebPageTest/k6 → `web-performance`. Directive choices →
`astro-islands`; caching APIs → `astro-server`. If a skill isn't installed, apply general performance practice.

## References
- `references/astro-performance.md` — Astro CWV causes, JS budget, images, Fonts API, CSS/scripts, navigation.
- `references/build-performance.md` — `--timings`, stable and experimental build levers, CI caching.
- `references/caching-delivery.md` — static and on-demand caching, route cache/ISR/CDN, image delivery.
