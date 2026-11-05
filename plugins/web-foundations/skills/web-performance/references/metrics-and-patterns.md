# Performance Metrics & Loading Patterns

## Perception windows
0–100 ms feels instant · 100–1000 ms feels continuous · > 1 s focus lost · > 10 s abandonment.
Frameworks: Core Web Vitals, Lighthouse, RAIL.

## Core Web Vitals (field, p75)
| Metric | Measures | Good | Typical causes |
|---|---|---|---|
| **LCP** | largest visible element rendered | ≤ 2.5 s | big initial bundle, CSR-only public pages, unprioritized hero image, slow TTFB/API waterfalls, render-blocking CSS/fonts |
| **INP** | interaction → next paint | ≤ 200 ms | long tasks, expensive re-renders of big trees, heavy template expressions, sync work in handlers, third-party scripts |
| **CLS** | unexpected layout shift | ≤ 0.1 | images w/o dimensions, late-inserted banners, lazy-component placeholders with wrong size, font swaps |

## Supporting metrics
TTFB (server/edge/network) · FCP · TBT (sum of long-task portions > 50 ms between FCP and TTI; lab proxy for INP) ·
TTI · Speed Index · page weight · DCL · request count · cache hit rate · API latency p50/p75/p95/p99 · error rate.

## Diagnosis map
| Symptom | First checks |
|---|---|
| High TTFB | origin/SSR render time, API calls blocking SSR, CDN miss, redirects, TLS |
| High LCP, ok TTFB | LCP image priority (`fetchpriority="high"` / the framework image component's priority flag), render-blocking CSS/fonts, initial JS size, CSR waiting for data |
| High INP / TBT | long tasks in Performance panel → handlers, re-render churn (framework devtools profiler), third-party |
| High CLS | Rendering → Layout Shift Regions; dimensions/aspect-ratio, placeholder sizing, `font-display` + fallback metrics |
| Slow route change | lazy chunk size, resolver/guard waterfalls, sequential API calls |
| Degrades over session | memory leaks: subscriptions, listeners, timers, detached DOM |

## Loading patterns
- **Optimize loading sequence**: HTML → critical CSS → route-critical JS/media first; shallow dependency graph; non-essential later.
- **Dynamic import**: route features, admin areas, editors/charts, locale packs (route-level code splitting, deferred components, `import()`); handle loading/error states.
- **Import on visibility**: viewport-triggered deferred components / IntersectionObserver for near-the-fold content; prefetch just before. Never for above-the-fold.
- **Import on interaction**: load on interaction, prefetch on hover, for filters, help overlays, heavy modals.
- **Bundle splitting**: by route and feature; meaningful boundaries (avoid duplicate code across tiny chunks); review with analyzers.
- **PRPL**: Preload critical route resources · Render shell + primary content early · Pre-cache likely next routes · Lazy-load the rest.
- **Tree shaking**: ESM, side-effect-free libs, named imports; verify with bundle analysis (bad `sideEffects` metadata defeats it).
- **Preload** (high priority, current navigation: LCP image, critical font) — sparingly. **Prefetch** (low priority, next navigation) — selectively.
  `preconnect`/`dns-prefetch` for critical third-party origins.
- **Third parties**: after core content, `async`/`defer`, lazy-mount embeds, remove unused vendors, measure separately (often dominate long tasks).
- **List virtualization**: render visible rows + buffer; stable item size; combine with pagination/incremental fetch.
- **Compression**: Brotli preferred, Gzip fallback, precompressed at CDN/server; verify `Content-Encoding`.

## Event loop essentials
Task (macrotask: script, timers, events, I/O) → drain **all** microtasks (Promise callbacks, `queueMicrotask`, MutationObserver) →
optional render (rAF, style, layout, paint, composite) → next task. Long microtask chains block rendering like sync code.
Break up work (`scheduler.yield()` where available, `setTimeout` chunking), keep handlers short, move > 16 ms frame-budget /
> 50 ms long-task work to Web Workers.

## Media & fonts
AVIF/WebP, responsive `srcset`/`sizes`, the framework's image component (priority + `fetchpriority="high"` for LCP, width/height
required, image CDN loaders), `loading="lazy"` off-screen, BlurHash/LQIP placeholders; WOFF2 only, subset, `font-display: swap|optional`,
preload the 1–2 critical fonts, consider system font stacks; efficient video formats.

## Misc
Correct viewport meta; modern JS output only (no unnecessary polyfills — check `browserslist`/`polyfills`); throttle/debounce
scroll/resize/input/autosave; reduce DOM size and depth; minimize DOM access and batch writes; CSS transitions over JS
animation; avoid many expensive paint effects (`box-shadow`, `filter`, `backdrop-filter`) in scroll-heavy views; simple
class selectors.
