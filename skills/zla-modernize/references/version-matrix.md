# Angular Feature / Version Matrix (approximate)

Use to tailor advice to the project's installed version (`@angular/core` in package.json / lockfile).
Status labels change between minors — when it matters, confirm against angular.dev or the installed package
(`node_modules/@angular/core/package.json`, `node_modules/@angular/core/schematics/collection.json`).
Last checked against angular.dev: v22 (November 2026).

| Version | Notable capabilities |
|---|---|
| 14 | Typed reactive forms; `inject()` function; standalone (preview) |
| 15 | Standalone APIs stable; functional guards/resolvers/interceptors; `NgOptimizedImage` stable; directive composition (`hostDirectives`) |
| 16 | Signals (preview); `@Input({ required: true })`; `takeUntilDestroyed`/`DestroyRef`; esbuild builder (preview); SSR hydration (preview); `withComponentInputBinding` |
| 17 | Built-in control flow `@if/@for/@switch`; `@defer`; esbuild application builder (`@angular-devkit/build-angular:application`) default for new apps; `@angular/ssr`; signal `input()` (17.1), `model()` + signal queries (17.2), `output()` / `outputFromObservable` (17.3) |
| 18 | `@angular/build` package (`@angular/build:application`); zoneless (experimental); event replay; `@let` (18.1); route redirects as functions |
| 19 | `standalone: true` default; `linkedSignal`; `resource()`/`rxResource()` (experimental); `httpResource` (19.2, experimental); incremental hydration (preview); server route render modes; HMR for styles/templates |
| 20 | Signal APIs (`effect`, `linkedSignal`, `toSignal`, …) stable; zoneless stable (20.x); incremental hydration stable; revised style guide (no type suffixes, `inject()` preferred, `host` metadata over decorators); `NgIf`/`NgFor`/`NgSwitch` deprecated; `animate.enter`/`animate.leave` (20.2) and `@angular/animations` deprecated (20.2) |
| 21 | Zoneless default for new projects; Vitest default test runner; Signal Forms (experimental); Angular Aria (developer preview); Angular CLI MCP server |
| 22 | `OnPush` is the default (`Default` renamed `Eager`); Signal Forms stable; `resource`/`rxResource`/`httpResource` stable; `@angular/aria` stable; `@Service()` decorator + `injectAsync()`; Fetch is the default `HttpClient` backend (`withFetch()` deprecated, `withXhr()` opt-in); `strictTemplates` and incremental hydration on by default; TS 6.0 |

Deprecations to watch: Karma (deprecated upstream; Angular still supports it, Vitest is the default — Jasmine itself
is not deprecated), webpack browser builder (→ application builder), `HttpClientModule` (→ `provideHttpClient`),
`withFetch()` on v22+ (Fetch is the default), `@angular/animations` (→ CSS / `animate.*`, removal planned for v23),
`*ngIf/*ngFor/*ngSwitch` (→ control flow), `ComponentFactoryResolver`, `@angular/platform-browser-dynamic`
(→ `@angular/platform-browser`). Class-based guards (`CanActivate` etc.) are **not** deprecated — functional guards are
simply preferred.

Support policy: since v22, one major per year, each supported 12 months active + 12 months LTS (≈24 months).
v20 LTS ends 2026-11-28; v19 and older are unsupported. Upgrade one major at a time. Check
https://angular.dev/reference/releases and https://angular.dev/reference/versions for current dates and Node/TS ranges.
