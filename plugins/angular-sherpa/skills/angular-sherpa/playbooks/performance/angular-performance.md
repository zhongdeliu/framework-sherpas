# Angular-Specific Performance

## Change detection
| Mode | Behavior | Use |
|---|---|---|
| Default (eager) | whole tree checked every cycle | legacy only |
| **OnPush** | checked on input reference change, own/child event, `async` emission, signal read change, `markForCheck` | default for all components (default in newest versions — check project) |
| **Zoneless** (`provideZonelessChangeDetection()`) | no Zone.js patching; CD scheduled by signals, `markForCheck`, `async` pipe, events | modern default; requires signal/async-pipe/explicit patterns, removes zone.js (~bundle + overhead) |
- Zone apps: `NgZone.runOutsideAngular()` for scroll/mousemove/rAF loops; re-enter only on real state change.
- **Signals + OnPush**: only components that read a changed signal are refreshed. Keep template expressions cheap; derive with `computed()`.
- Avoid method calls in templates; use pure pipes or computed. Mutating objects/arrays in place breaks OnPush/signal updates.

## Lifecycle discipline
constructor = DI only · `ngOnChanges` (or `computed` from signal inputs) for input-derived recalcs · `ngOnInit` one-time setup ·
`ngDoCheck`/`ngAfter*Checked` = hot paths, keep trivial or avoid · `ngAfterViewInit` / `afterNextRender` for DOM-dependent work ·
teardown via `takeUntilDestroyed`/`DestroyRef`/`ngOnDestroy` (subscriptions, timers, observers, listeners).

## Lists & templates
- `@for (item of items; track item.id)` — stable identity, never `track $index` on mutable/reordered lists.
- CDK `CdkVirtualScrollViewport` for long lists; paginate server-side.
- `@defer` with triggers for below-the-fold/rare UI; lightweight correctly-sized `@placeholder`; `prefetch on idle|hover`.
- Pure pipes for formatting; avoid impure pipes.
- `NgOptimizedImage` for all content images.

## Loading
- Lazy routes: `loadChildren` / `loadComponent`; never lazy-load the default/landing route.
- Preloading: `withPreloading(PreloadAllModules)` or custom (e.g. on-hover / network-aware / `data.preload` flag strategy).
- Bundle: esbuild application builder, production config (minify, tree-shake), **budgets** in angular.json:
  ```json
  "budgets": [
    { "type": "initial", "maximumWarning": "500kB", "maximumError": "1MB" },
    { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" }
  ]
  ```
  Tune numbers per app; tighten over time.
- Analysis: `ng build --stats-json` + esbuild-visualizer / source-map-explorer; Bundlephobia before adding deps.
  Common offenders: moment/lodash full imports, icon packs, chart libs eagerly imported, polyfills, duplicated libs, CommonJS deps (warnings).

## Workers
- **Web Workers** (`ng generate web-worker`): CPU-heavy filtering/sorting, hashing/crypto, media transforms, local search, heavy rules.
  Message contract `{ type, payload, requestId }`; Transferables (ArrayBuffer) for large binary; wrap in a service exposing Observables/signals.
  Not for trivial logic, DOM work, or network-bound tasks. Measure before/after.
- **Service worker** (`ng add @angular/pwa`): `assetGroups` app shell `installMode: prefetch`, non-critical `lazy`;
  `dataGroups` `performance` strategy (stale OK) vs `freshness` (network-first with timeout); bounded `maxAge`/`maxSize`.

## Rendering
Hybrid per route: SSR/SSG for first-visit & SEO routes, CSR for authenticated dashboards, hydration (+ incremental hydration,
event replay) to avoid double rendering, `@defer` to progressively activate islands. HttpClient transfer cache avoids refetch.

## Data & caching
| Layer | Technique |
|---|---|
| In-memory | service cache (lost on reload) |
| RxJS | `shareReplay({ bufferSize: 1, refCount: true })`, `distinctUntilChanged` |
| Signals | `computed` memoization; `resource()` / `httpResource()` keyed by params |
| Service worker | dataGroups |
| Persistent | IndexedDB for large offline datasets |
API layer: aggregate dependent calls (BFF/composite endpoints), parallelize independent ones (`forkJoin`/`combineLatest`), share
streams across components, paginate + virtualize, optimistic updates for low-risk actions with rollback.

## Checklist (Angular)
OnPush everywhere · zoneless or `runOutsideAngular` for hot events · signals/computed over template methods · `track` by id ·
virtual scroll · `@defer` non-critical · lazy routes + sensible preloading · budgets enforced · no leaks (teardown) ·
`NgOptimizedImage` · SSR/SSG + hydration where LCP/SEO matter · no duplicate HTTP calls · Web Worker for > 50 ms CPU tasks.

## Angular causes behind Core Web Vitals
CWV targets, the symptom → cause map and loading patterns live in `web-sherpa` (performance). Angular-specific causes:
| Metric | Typical Angular causes |
|---|---|
| **LCP** | big initial bundle, CSR-only public pages, LCP image without `NgOptimizedImage priority`, resolver/API waterfalls |
| **INP** | default (eager) CD on big trees, template method calls, heavy handlers, zone-triggered CD storms |
| **CLS** | `@defer` placeholders with the wrong size, images without dimensions, late banners |
Angular tools for the generic patterns: route-level `loadComponent`/`loadChildren`; `@defer (on viewport)` for import on
visibility; `@defer (on interaction; prefetch on hover)` for import on interaction; `NgOptimizedImage` (`ngSrc`, `priority`,
required width/height, CDN loaders) for media.

## Profiling with Angular DevTools
Generic workflow (production build, Performance panel, one fix at a time) is in `web-sherpa` (performance). Angular DevTools panels:
**Profiler** (CD cycles, costly components), **Components** (state, signals, inputs), **Injector Tree** (duplicate service
instances, provider scope), **Router Tree** (lazy boundaries, guard/resolver waterfalls). Angular budgets in `angular.json`
are the PR-level bundle gate next to Lighthouse CI.

## Service worker caching (Angular)
Serve `ngsw.json` and `ngsw-worker.js` with `no-cache`; make sure an nginx `json` extension rule doesn't catch `ngsw.json`.
Share streams with `shareReplay({ bufferSize: 1, refCount: true })` to kill duplicate GETs.
