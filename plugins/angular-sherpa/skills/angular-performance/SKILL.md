---
name: angular-performance
description: Diagnose and improve Angular application performance. Use for slow loading or interactions, poor Core Web Vitals (LCP, INP, CLS), large bundles or budget errors, change detection cost (OnPush, signals, zoneless, NgZone), lazy loading/@defer/preloading, SSR/hydration performance, images and fonts, service/web workers, caching and HTTP headers, compression/CDN/HTTP2-3 config, CORS preflight latency, profiling with Chrome/Angular DevTools, or setting up Lighthouse CI, WebPageTest and k6 performance tests.
---

# angular-performance — Angular Performance

Rule #1: **measure, change one thing, measure again.** No speculative refactors.

## Step 0 — Context
Angular version, zone vs zoneless, builder, budgets (`angular.json`), SSR/prerender, image handling, hosting (nginx/CDN config if
in repo), existing RUM/Lighthouse setup. Ask what "slow" means: initial load, route change, interaction, long session, which page,
which device class.

## Workflow A — Diagnose
1. **Get numbers**: field data if available (RUM/CrUX), else lab: Lighthouse (mobile profile) on a **production build**, DevTools
   Performance trace with 4× CPU + network throttling. If you can't run tools, give the user exact steps to capture them.
2. Map symptom → likely cause with the diagnosis table in `references/metrics-and-patterns.md`.
3. For runtime issues: Angular DevTools Profiler → components with frequent/expensive CD → template expressions, list identity,
   derived state, handlers (`references/testing-profiling.md`).
4. For load issues: bundle analysis (`ng build --stats-json` + esbuild-visualizer/source-map-explorer), initial vs lazy chunks,
   eager heavy deps, LCP element priority, render-blocking CSS/fonts, request waterfalls.
5. For delivery issues: check cache headers, compression, HTTP/2-3, CDN, CORS preflights, SPA fallback (`references/server-delivery.md`).

## Workflow B — Fix (prioritized)
Order by impact/effort; typical wins:
1. Lazy-load routes, `@defer` heavy below-the-fold UI, remove/replace heavy eager deps, set budgets.
2. `NgOptimizedImage` with `priority` on the LCP image; fix image dimensions (CLS); font strategy.
3. OnPush + signals/`computed`; remove template method calls; `track` by id; virtual scroll; `runOutsideAngular` or zoneless.
4. Kill duplicate requests (`shareReplay`), parallelize/aggregate API calls, cache with invalidation.
5. Server: immutable caching for hashed assets, `no-cache` index.html/ngsw files, Brotli, HTTP/2+, same-origin `/api`.
6. SSR/SSG + hydration (+ incremental hydration) for public LCP/SEO-critical routes; Web Workers for > 50 ms CPU tasks.
Show code/config diffs; state expected metric impact and how to verify.

## Workflow C — Guard against regressions
Budgets in `angular.json`, Lighthouse CI assertions on critical routes (separate mobile/desktop thresholds), nightly WebPageTest/k6
for SSR/API, RUM with p75 CWV alerts. Templates in `references/testing-profiling.md`.

## References
- `references/metrics-and-patterns.md` — CWV targets, metrics, symptom→cause table, loading patterns (PRPL, preload/prefetch, third parties), event loop, media/fonts.
- `references/angular-performance.md` — change detection, zoneless, lifecycle, lists/templates, lazy loading, budgets, workers, rendering, caching, checklist.
- `references/server-delivery.md` — fallback routes, cache headers, CDN, compression, HTTP/2-3/TLS, CORS preflights, SSR scaling, API latency.
- `references/testing-profiling.md` — Lighthouse CI, WebPageTest, k6, testing practices, DevTools/Angular DevTools workflow, Node SSR profiling.
