# Angular Rendering & Workspace

Framework-neutral workspace models, rendering concepts and C4/arc42/ADR templates live in `web-sherpa` (architecture).

## Workspace tooling for Angular
Nx is the usual Angular choice for monorepos (Angular generators, project graph, affected tasks, remote cache,
module-boundary lint). Standalone Angular CLI workspaces with `projects/` work for a few apps/libs.

## Rendering strategies in Angular
| Strategy | Angular API | Notes |
|---|---|---|
| **CSR** | default `ng new` without SSR | private/highly interactive apps |
| **SSR** + hydration | `@angular/ssr`, `provideClientHydration()` | public, request-specific, SEO/LCP-sensitive pages |
| **SSG / prerender** | `RenderMode.Prerender` in server routes | marketing, docs, landing pages |
| **Deferrable views** | `@defer` — triggers `on idle/viewport/interaction/hover/timer/immediate`, `when cond`, `prefetch on …` | heavy non-critical UI; never above-the-fold/LCP content; lightweight stable placeholders |
| **Incremental hydration** | `hydrate on …` | large trees, mixed criticality, mobile-heavy traffic; introduce after SSR + hydration are stable |
Hybrid per route: `RenderMode.Prerender | Server | Client` via the server routes config.

### SSR design rules
- Guard browser APIs (`window`, `document`, `localStorage`, `navigator`) with `isPlatformBrowser`,
  `afterNextRender`, or environment-safe abstraction services (`InjectionToken` for `WINDOW`/storage).
- `provideClientHydration(withEventReplay(), withIncrementalHydration())` on v19–21; on v22+ incremental hydration (and event
  replay) are on by default — opt out with `withNoIncrementalHydration()`.
- Avoid duplicate fetches: HttpClient transfer cache (default with hydration) / `TransferState`.
- Fetch backend for HttpClient on the server (default on v22+; `withFetch()` on v17–21).
- No direct DOM manipulation (breaks hydration: NG0500-series errors); `ngSkipHydration` only as a temporary escape.
- AnalogJS as a meta-framework alternative (file routing, API routes, Vite).

### CSR optimization
Route-level lazy loading, `@defer`, service worker + HTTP caching headers, preloading strategy, budgets.

## Angular documentation tooling
Compodoc for libraries/services API docs, Storybook as component catalog; architecture docs follow the `web-sherpa` (architecture) templates.
