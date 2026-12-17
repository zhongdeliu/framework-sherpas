# Performance playbook — Performance Foundations

Rule #1: **measure, change one thing, measure again.** No speculative refactors.

## Step 0 — Context
What "slow" means (initial load, route change, interaction, long session), which page, which device class; hosting/CDN config
in the repo; existing RUM/Lighthouse setup. Framework-specific causes and APIs belong to the framework sherpa (`angular-sherpa`, `astro-sherpa`) if installed.

## Workflow A — Diagnose
1. **Get numbers**: field data (RUM/CrUX) if available, else lab: Lighthouse (mobile profile) on a **production build**,
   DevTools Performance trace with 4× CPU + network throttling. If you can't run tools, give exact capture steps.
2. Map symptom → likely cause with `playbooks/performance/metrics-and-patterns.md`.
3. Runtime issues: profiling workflow in `playbooks/performance/testing-profiling.md`.
4. Load issues: bundle analysis, initial vs lazy chunks, eager heavy deps, LCP element priority, render-blocking CSS/fonts, waterfalls.
5. Delivery issues: cache headers, compression, HTTP/2-3, CDN, CORS preflights, fallback routes (`playbooks/performance/server-delivery.md`).

## Workflow B — Fix (prioritized by impact/effort)
1. Split code by route, defer heavy below-the-fold UI, drop or replace heavy eager deps.
2. LCP image priority + dimensions, font strategy.
3. Cut re-render cost, long tasks and duplicate requests; move > 50 ms CPU work to workers.
4. Server: immutable caching for hashed assets, `no-cache` entry points, Brotli, HTTP/2+, same-origin `/api`.
5. SSR/SSG for public LCP/SEO-critical routes.
Show diffs; state expected metric impact and how to verify.

## Workflow C — Guard against regressions
Bundle budgets, Lighthouse CI assertions on critical routes (mobile/desktop thresholds), nightly WebPageTest/k6, RUM with p75 CWV
alerts. Templates in `playbooks/performance/testing-profiling.md`.

## References
- `playbooks/performance/metrics-and-patterns.md` — CWV targets, metrics, symptom→cause map, loading patterns, event loop, media/fonts.
- `playbooks/performance/server-delivery.md` — fallback routes, cache headers, CDN, compression, HTTP/2-3/TLS, CORS preflights, SSR scaling, API latency.
- `playbooks/performance/testing-profiling.md` — Lighthouse CI, WebPageTest, k6, testing practices, DevTools workflow, Node SSR profiling.
