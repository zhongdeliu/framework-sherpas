# Angular Best-Practice Checklist

IDs let reviews and audits cite rules (`BP-RX-03`). Severity is the *default* — adjust for context.
Severity scale: **blocker** (bug, security hole, data loss) · **major** (leak, perf regression,
architecture violation) · **minor** (maintainability) · **nit** (style/consistency).

## Components & templates (BP-CMP)
| ID | Rule | Sev |
|---|---|---|
| CMP-01 | Components contain display logic only; business logic in services | major |
| CMP-02 | Small, single-purpose components; smart (container) vs presentational split | minor |
| CMP-03 | No method calls / heavy expressions in templates (run every CD cycle) → `computed()`, pure pipe | major |
| CMP-04 | No complex logic in templates (even chained `&&`) → move to class | minor |
| CMP-05 | `OnPush` change detection. v22+: it's the default, so don't set it explicitly — flag `ChangeDetectionStrategy.Eager`/`Default` in new code (`Eager` lines added by the v22 `ng update` migration are expected). ≤v21: set `OnPush` explicitly | major (new code) |
| CMP-06 | No direct DOM manipulation (`document.*`, `nativeElement.innerHTML`) → bindings, `Renderer2`, CDK | major |
| CMP-07 | Don't pass Observables as inputs; parent resolves (`async`/`toSignal`) and passes values/signals | minor |
| CMP-08 | `protected` template-only members, `readonly` Angular-managed fields | nit |
| CMP-09 | Required inputs enforced (`input.required()`) instead of runtime checks | minor |
| CMP-10 | `[class]`/`[style]` bindings over `ngClass`/`ngStyle` | nit |
| CMP-17 | `host: {}` metadata over `@HostBinding`/`@HostListener` (decorators exist only for backwards compatibility) | nit |
| CMP-18 | Import only the directives/pipes a template uses (`AsyncPipe`, `DatePipe`, …), not `CommonModule` | nit |
| CMP-19 | No `standalone: true` in decorators (default since v19) | nit |
| CMP-20 | Templates don't assume browser globals (`window`, `new Date()`) — expose them from the class / via DI (SSR-safe) | minor |
| CMP-21 | `NgOptimizedImage` (`ngSrc`) for static images (not for inline base64) | minor |
| CMP-11 | Don't disable view encapsulation; avoid `::ng-deep` (expose CSS vars / inputs instead) | minor |
| CMP-12 | No inline styles; styles live in stylesheets | nit |
| CMP-13 | Lifecycle hooks thin, delegate to named methods | nit |
| CMP-14 | Base classes only for genuinely shared behavior (forms/CRUD); prefer composition (`inject`-based helpers, host directives) | minor |
| CMP-15 | `@for` has a stable `track` expression (id, not `$index` for mutable lists) | major |
| CMP-16 | Modern control flow (`@if/@for/@switch`) over `*ngIf/*ngFor` in new code | nit |

## Reactivity — RxJS (BP-RX)
| ID | Rule | Sev |
|---|---|---|
| RX-01 | No nested `subscribe()` → flattening operators (`switchMap`, `concatMap`, `mergeMap`, `exhaustMap`) | major |
| RX-02 | Every manual subscription has deterministic teardown (`takeUntilDestroyed`, `DestroyRef`, `take(1)`) | major (leak) |
| RX-03 | Prefer `async` pipe / `toSignal()` over manual subscribe-and-assign | minor |
| RX-04 | Subjects are private; expose `asObservable()` / readonly signals | minor |
| RX-05 | Cold HTTP streams consumed multiple times are shared (`shareReplay({bufferSize:1, refCount:true})`) | major (dup requests) |
| RX-06 | Errors handled (`catchError` returning fallback, or rethrow typed error); stream doesn't silently die | major |
| RX-07 | Correct flattening operator: `switchMap` search/typeahead, `concatMap` ordered writes, `exhaustMap` submit buttons, `mergeMap` parallel independent | major |
| RX-08 | Pure operator functions; side effects isolated in `tap` or effects | minor |
| RX-09 | Pipeable operators only; keep `pipe()` chains readable (formatter handles layout) | nit |

## Reactivity — Signals (BP-SIG)
| ID | Rule | Sev |
|---|---|---|
| SIG-01 | Derivable state uses `computed()` (or `linkedSignal()` when it must also be writable/reset from a source), never manual sync or `effect()` writing signals | major |
| SIG-02 | `effect()` is the last API you reach for: only for side effects into non-signal APIs (logging, persistence, analytics); DOM work in `afterRenderEffect`/`afterNextRender` | minor |
| SIG-03 | Immutable updates via `set`/`update` (`update(list => [...list, x])`), never mutate signal contents in place | major (no CD) |
| SIG-04 | `computed()` pure and cheap; split expensive derivations | minor |
| SIG-05 | Bridge intentionally: `toSignal()` for UI consumption, `toObservable()` to join RxJS pipelines | minor |
| SIG-06 | Signal inputs/outputs/model in new code | nit |
| SIG-07 | Long-lived async (polling, websockets, orchestration) stays in RxJS (or `resource`/`rxResource` for request→state) | minor |

## Services, DI, architecture (BP-ARC)
| ID | Rule | Sev |
|---|---|---|
| ARC-01 | Components never call `HttpClient` directly; data services do | major |
| ARC-02 | Service scope deliberate: root vs route vs component; private services provided locally | minor |
| ARC-03 | Abstractions via abstract class / `InjectionToken` where implementations swap | minor |
| ARC-04 | Feature boundaries respected (no deep imports into another feature's internals) | major |
| ARC-05 | Standalone-first; NgModules only where they add value | minor |
| ARC-06 | Functional guards/interceptors/resolvers preferred (class guards are not deprecated) | nit |
| ARC-09 | `inject()` over constructor injection in new code | nit |
| ARC-10 | v22+: `@Service()` for new root singletons; otherwise `@Injectable({ providedIn: 'root' })` | nit |
| ARC-07 | Shared state lives in services exposing readonly signals; add a state library (NgRx SignalStore/Store) when complexity justifies it; no ad-hoc global mutable singletons | major |
| ARC-08 | Centralized error handling (ErrorHandler + interceptor + component fallback) | major |

## Forms (BP-FRM)
| ID | Rule | Sev |
|---|---|---|
| FRM-01 | v22+: Signal Forms (`@angular/forms/signals`) for new forms; otherwise typed Reactive Forms over template-driven for anything non-trivial | minor |
| FRM-02 | No `UntypedFormGroup`/`any` in new code | minor |
| FRM-03 | Custom controls implement `ControlValueAccessor` properly (touched, disabled) | major |
| FRM-04 | Validation logic in validators, not templates | minor |
| FRM-05 | On v21 Signal Forms are experimental — use only with team agreement; don't mass-migrate existing Reactive Forms | minor |

## Accessibility (BP-A11Y)
| ID | Rule | Sev |
|---|---|---|
| A11Y-01 | Passes automated AXE checks (lint `templateAccessibility`, axe in component/E2E tests) | major |
| A11Y-02 | WCAG AA: color contrast, labels, keyboard operability, visible focus, focus management on route/dialog changes | major |
| A11Y-03 | Native semantic elements first; ARIA only to fill gaps (or `@angular/aria` / CDK a11y primitives) | minor |

## Performance (BP-PERF) — details in performance playbook
Lazy-load routes; `@defer` non-critical UI; pure pipes; virtual scroll for long lists; images via `NgOptimizedImage`;
bundle budgets in `angular.json`; cache stable API responses; SSR/prerender/hydration where SEO/LCP matter.

## Security (BP-SEC) — details in security playbook
No `bypassSecurityTrust*` without review + justification; no `innerHTML` with untrusted data; no secrets in
`environment.ts`; never trust client input; validate at boundaries.

## Quality (BP-QA)
| ID | Rule | Sev |
|---|---|---|
| QA-01 | No `any`; strict TS + strict templates | minor |
| QA-02 | Specs test behavior; no empty/"should create"-only specs giving false confidence | minor |
| QA-03 | Lint clean (typescript-eslint, angular-eslint, rxjs plugin) | minor |
| QA-04 | Dead code / commented-out code removed | nit |
| QA-05 | Functions short and single-purpose; enforce with a complexity lint rule (e.g. `sonarjs/cognitive-complexity`) rather than line counts | nit |
| QA-06 | Production telemetry: errors, Web Vitals, API latency | minor |
| QA-07 | No browser-specific hacks; build on standards | minor |
