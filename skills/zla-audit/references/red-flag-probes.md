# Red-Flag Probes

Fast `grep`/`rg` probes to locate likely issues. A hit is a **lead, not a finding** — read the code before reporting.
Run against changed files (review) or `src/` / `projects/` / `libs/` (audit). Exclude `node_modules`, `dist`, `.angular`.

| Probe | Pattern (ripgrep) | Why it matters | Rule |
|---|---|---|---|
| Sanitizer bypass | `bypassSecurityTrust` | disables XSS protection | SEC |
| Raw DOM sinks | `innerHTML\s*=\|outerHTML\|insertAdjacentHTML\|document\.write` | unsanitized DOM writes | SEC / CMP-06 |
| nativeElement manipulation | `nativeElement\.(style\|innerHTML\|appendChild\|classList)` | bypasses Angular rendering, SSR-unsafe | CMP-06 |
| eval-like | `\beval\(\|new Function\(\|setTimeout\(\s*['"\`]` | code injection | SEC |
| Tokens in storage | `localStorage\.(setItem\|getItem)\(.*(token\|jwt\|auth)` (case-insensitive) | XSS-readable credentials | SEC |
| Secrets in env files | `(apiKey\|secret\|password\|clientSecret)\s*:` in `environment*.ts` | shipped to browser | SEC |
| Nested subscribe | `subscribe\([^)]*=>[^;]*\.subscribe\(` (multiline: `rg -U`) | leaks, races | RX-01 |
| Manual subscribe | `\.subscribe\(` | check teardown exists | RX-02/03 |
| takeUntil w/o destroy | `takeUntil\(this\.(destroy\|unsubscribe)` | legacy pattern → `takeUntilDestroyed` | RX-02 |
| Public subjects | `^\s*(public\s+)?\w+\s*=\s*new (Behavior\|Replay)?Subject` | write side exposed | RX-04 |
| Eager CD (v22+) | `ChangeDetectionStrategy\.(Eager\|Default)` (expected where the v22 migration added it; flag in new code) | perf | CMP-05 |
| Default CD (≤v21) | components without `ChangeDetectionStrategy.OnPush` (compare counts of `@Component` vs `OnPush`) | perf | CMP-05 |
| Host decorators | `@HostBinding\|@HostListener` | prefer `host: {}` | CMP-17 |
| CommonModule imports | `CommonModule` in standalone `imports` | import only what's used | CMP-18 |
| Redundant standalone | `standalone:\s*true` | default since v19 | CMP-19 |
| Plain img | `<img [^>]*\bsrc=` in `.html` (skip `data:` URIs) | `NgOptimizedImage` candidate | CMP-21 |
| Template method calls | `\{\{\s*\w+\(` or `\]="\w+\(` in `.html` (exclude signal reads — check if the member is a signal) | runs every CD | CMP-03 |
| `track $index` | `track \$index` | DOM churn on mutable lists | CMP-15 |
| Legacy control flow | `\*ngIf\|\*ngFor\|\*ngSwitch` | migration candidate | CMP-16 |
| `ngClass`/`ngStyle` | `\[ngClass\]\|\[ngStyle\]` | prefer class/style bindings | CMP-10 |
| `::ng-deep` | `::ng-deep` | style leaks | CMP-11 |
| Encapsulation off | `ViewEncapsulation\.None` | global styles | CMP-11 |
| `any` | `:\s*any\b\|<any>\|as any` | type safety | QA-01 |
| `$any(` in templates | `\$any\(` | template type escape | QA-01 |
| Non-null assertions | `!\.\|!\)` (noisy — sample) | hidden null bugs | QA-01 |
| HttpClient in components | `HttpClient` in files containing `@Component` (v20 naming has no `.component.ts` suffix) | layering | ARC-01 |
| Untyped forms | `UntypedForm\|FormGroup<any>` | typing | FRM-02 |
| Schemas in tests | `NO_ERRORS_SCHEMA\|CUSTOM_ELEMENTS_SCHEMA` in `*.spec.ts` | hides template errors | testing |
| Disabled/focused tests | `\b(xit\|xdescribe\|fit\|fdescribe)\(\|\.(skip\|only)\(` | lost coverage / CI risk | testing |
| Empty specs | spec files containing only `should create` | false confidence | QA-02 |
| Hard waits in E2E | `waitForTimeout\|cy\.wait\(\d` | flaky tests | testing |
| XPath locators | `xpath=\|//\w+\[` in e2e | brittle | testing |
| Console noise | `console\.(log\|debug)` | leaks data, noise | QA |
| Deep relative imports | `from '(\.\./){3,}` | missing path aliases | style |
| Cross-feature deep import | `from '.*features/[^/]+/(?!index)` across feature folders | boundary violation | ARC-04 |
| Barrel-less public API | features without `index.ts` | boundary hygiene | ARC-04 |
| Full lodash/moment | `from 'lodash'$\|from 'moment'` | bundle size | PERF |
| Window/document access | `\bwindow\.\|\bdocument\.` outside platform-guarded code | SSR breakage | SSR |
| Zone-dependent code in zoneless app | `NgZone\|fakeAsync\|onStable` in a zoneless app (v21+: no `provideZoneChangeDetection` and no `zone.js` polyfill; v20: `provideZonelessChangeDetection` present) | correctness | PERF |
