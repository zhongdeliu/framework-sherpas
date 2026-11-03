# Modernization Playbook

Principle: **upgrade the framework first, then modernize idioms in small, reviewable, mostly automated waves.**
Each wave = own branch/PR, green build + tests, no behavior change. Prefer official schematics over hand edits.

## 0. Discover available migrations (version-aware)
```bash
cat node_modules/@angular/core/package.json | grep '"version"'
cat node_modules/@angular/core/schematics/collection.json      # generator migrations (ng generate @angular/core:<name>)
cat node_modules/@angular/core/schematics/migrations.json      # automatic ng update migrations
```
Only recommend migrations that exist in the installed version.

## 1. Framework upgrade (one major at a time)
1. Read the guide: `https://angular.dev/update-guide?v=<from>.0-<to>.0`.
2. Clean tree, green tests. Check third-party compatibility (Material/CDK, NgRx, Nx, ngx-* libs).
3. `npx ng update @angular/core@<n> @angular/cli@<n>` (+ `@angular/material@<n>`, `@ngrx/store@<n>`, Nx via `nx migrate`).
4. Commit migration output separately from manual fixes.
   v21→v22 runs automatic migrations (e.g. `change-detection-eager`, `http-xhr-backend`, `strict-templates-default`,
   `incremental-hydration`): the `ChangeDetectionStrategy.Eager` / `withXhr()` lines they add preserve old behavior — expected in the diff.
5. Update TypeScript/RxJS/zone.js/Node per the compatibility table.

## 2. Idiom waves (typical order)
| Wave | Command (verify name in collection.json) | Notes |
|---|---|---|
| Build system → application builder | `ng update @angular/cli --name use-application-builder` | esbuild/Vite; check custom webpack configs, `require` usage, `assets` → `public/` |
| NgModules → standalone | `ng g @angular/core:standalone` (modes: convert declarations → prune modules → bootstrap) | run three passes, test between |
| Control flow | `ng g @angular/core:control-flow` | `*ngIf/*ngFor/*ngSwitch` → `@if/@for/@switch`; review `track` expressions it generates |
| `inject()` | `ng g @angular/core:inject` | constructor DI → `inject()`; watch inheritance + `super()` |
| Signal inputs | `ng g @angular/core:signal-input-migration` | `@Input` → `input()`; template reads become `x()`; `ngOnChanges` logic → `computed`/`effect` |
| Outputs | `ng g @angular/core:output-migration` | `@Output() EventEmitter` → `output()` |
| Signal queries | `ng g @angular/core:signal-queries-migration` | `@ViewChild` etc. → `viewChild()` |
| Lazy routes | `ng g @angular/core:route-lazy-loading` | eager `component:` → `loadComponent` |
| Cleanups | `ng g @angular/core:cleanup-unused-imports`, `ng g @angular/core:self-closing-tag` | cosmetic, low risk |
| HttpClient | manual: `HttpClientModule` → `provideHttpClient(withInterceptors([...]))` (+ `withFetch()` on v17–21 only; Fetch is the default on v22+, `withXhr()` if you need upload progress); class interceptors → `HttpInterceptorFn` | |
| Guards/resolvers | manual: class `CanActivate` → `CanActivateFn` with `inject()` | optional — class guards are not deprecated |
| OnPush | ≤v21: manual or tool-assisted, start with presentational leaf components. v22: `ng update` adds `ChangeDetectionStrategy.Eager` to components that relied on the old default — remove it feature by feature | verify no in-place mutation of inputs |
| Zoneless | v21+: remove `provideZoneChangeDetection()` and the `zone.js` polyfills (zoneless is the default); v20: add `provideZonelessChangeDetection()` and remove `zone.js` | prerequisites: OnPush-compatible, no reliance on zone-triggered CD (setTimeout mutating state, 3rd-party callbacks), tests off `fakeAsync` where needed, SSR stability via `PendingTasks`/`pendingUntilEvent()`, Reactive Forms `setValue` from callbacks needs signals or `markForCheck`. The Angular CLI MCP server offers `onpush_zoneless_migration` |
| Animations | `@angular/animations` → CSS + `animate.enter/leave` (where available) | |
| State | BehaviorSubject services → signal services / SignalStore | per feature, behind the same public API |
| Forms | v22+: Signal Forms for new forms, keep existing Reactive Forms; v21: Signal Forms experimental | don't mass-migrate working forms |
| Tests | Karma/Jasmine → Vitest (or Jest) | setup: `ng update @angular/cli --name migrate-karma-to-vitest` (v22); spec refactor: `ng g @schematics/angular:refactor-jasmine-vitest` (experimental); then fix remaining `jasmine.createSpyObj` → `vi.fn()` helpers |
| E2E | Protractor/Cypress → Playwright | Protractor is dead; Cypress is optional to migrate |
| Lint | TSLint → ESLint (`ng add @angular-eslint/schematics`), legacy `.eslintrc` → flat config | |
| v22 generators | `ng g @angular/core:ngclass-to-class`, `ngstyle-to-style`, `common-to-standalone`, `router-testing-module-migration`, `service` (`@Injectable` → `@Service`), combined `signals` | confirm names in the installed `collection.json` |
| Style guide v20 naming | optional; `ng g` defaults change — keep repo consistent, don't mass-rename without team agreement | |

## 3. Risk controls
- Characterization tests for critical flows before big waves (Playwright smoke on key journeys).
- Feature-by-feature for manual waves (OnPush, zoneless, state) — strangler approach.
- Track progress metrics: % standalone, % OnPush, % signal inputs, `*ngIf` count, `any` count, bundle size, CWV.
- Keep a `MODERNIZATION.md` / ADR documenting target state, order, and done criteria.

## 4. Done criteria (target state, v20+)
Standalone bootstrap with `app.config.ts` · application builder · control flow everywhere · `inject()` · signal inputs/outputs/queries ·
OnPush everywhere (no `Eager` on v22+) → zoneless · functional guards/interceptors · `provideHttpClient()` (Fetch backend) · lazy routes · `@defer` for heavy UI ·
Vitest + Playwright · ESLint flat config · strict TS + strict templates · budgets enforced.
