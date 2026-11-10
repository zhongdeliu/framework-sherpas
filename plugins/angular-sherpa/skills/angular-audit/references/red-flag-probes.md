# Red-Flag Probes

Fast `grep`/`rg` probes to locate likely issues. A hit is a **lead, not a finding** — read the code before reporting.
Run against changed files (review) or `src/` / `projects/` / `libs/` (audit). Exclude `node_modules`, `dist`, `.angular`.

**Shell hygiene:** always quote globs and patterns (`-g '!*.spec.ts'`, `-g '*.html'`) — unquoted, zsh/bash may expand or
reject them and the probe silently reports 0. Treat a surprising 0 as a probe failure until a known hit confirms it.
Most probes should exclude specs (`-g '!*.spec.ts'`) unless the probe is about tests.
**Table escaping:** `\|` in the table is only the Markdown escape for `|` — type a plain `|` in the real command
(in a ripgrep regex `\|` matches a literal pipe, so a verbatim copy silently finds nothing). No `rg`? Use `git grep -nE`
with the same regex.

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
| Public subjects | `^\s*(public\s+\|readonly\s+)?[\w$]+\s*=\s*new (Behavior\|Replay)?Subject` (`[\w$]` so `foo$` names match) | write side exposed | RX-04 |
| Reassigned subjects | `this\.[\w$]+\s*=\s*new (Behavior\|Replay)?Subject` outside the field declaration | live subscribers silently detached | RX-04 |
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
| Schemas in tests | `rg -l 'NO_ERRORS_SCHEMA\|CUSTOM_ELEMENTS_SCHEMA' -g '*.spec.ts'` (count files, not lines) | hides template errors | testing |
| Disabled/focused tests | `\b(xit\|xdescribe\|fit\|fdescribe)\(\|\.(skip\|only)\(` | lost coverage / CI risk | testing |
| Empty specs | spec files containing only `should create` | false confidence | QA-02 |
| Hard waits in E2E | `waitForTimeout\|cy\.wait\(\d` | flaky tests | testing |
| XPath locators | `xpath=\|//\w+\[` in e2e | brittle | testing |
| Console noise | `console\.(log\|debug)` | leaks data, noise | QA |
| Deep relative imports | `from '(\.\./){3,}` | missing path aliases | style |
| Cross-feature deep import | `from '.*features/[^/]+/(?!index)` across feature folders | boundary violation | ARC-04 |
| Barrel-less public API | features without `index.ts` | boundary hygiene | ARC-04 |
| Async / DOM effects | `effect\(\s*async` and files with both `effect\(` and `nativeElement` | effects are for non-signal side effects; DOM work → `afterRenderEffect` | SIG-02 |
| Subscribe inside effect | `effect\(` files containing `\.subscribe\(` | no cancellation → stale results race | RX-07 |
| Hand-built auth headers | `Authorization:\s*` outside `*interceptor*` files | duplicated auth, easy to forget | ARC-01 / SEC |
| Full lodash/moment | `from 'lodash'$\|from 'moment'` | bundle size | PERF |
| Window/document access | `\bwindow\.\|\bdocument\.` outside platform-guarded code | SSR breakage | SSR |
| Zone-dependent code in zoneless app | `NgZone\|fakeAsync\|onStable` in a zoneless app (v21+: no `provideZoneChangeDetection` and no `zone.js` polyfill; v20: `provideZonelessChangeDetection` present) | correctness | PERF |

## Script probes
Some issues need a per-file comparison rather than a single pattern.

**Subscriptions without teardown** (lead for RX-02 — then check whether the source is long-lived: service Subjects,
`valueChanges`, router/store streams; one-shot HTTP calls complete on their own):
```bash
for f in $(rg -l '\.subscribe\(' src -g '!*.spec.ts'); do
  s=$(rg -c '\.subscribe\(' "$f"); t=$(rg -c 'takeUntilDestroyed|take\(1\)|first\(\)|unsubscribe\(\)' "$f")
  [ "${t:-0}" -lt "$s" ] && echo "$f subscribe=$s teardown=${t:-0}"
done
```

**Unused dependencies** (lead — some packages are used only via `angular.json`, styles or tooling):
```bash
for d in $(node -p "Object.keys(require('./package.json').dependencies||{}).join(' ')"); do
  case "$d" in tslib|zone.js|@angular/compiler|@angular/platform-server) continue;; esac   # used implicitly
  rg -q --fixed-strings "'$d" src -g '!*.spec.ts' || rg -q --fixed-strings "$d" angular.json src -g '*.scss' || echo "unused? $d"
done
```

**Angular Elements / widget mode** — if `createCustomElement` is present, apply the widget checks in the audit checklist:
```bash
rg -l 'createCustomElement' src
```
