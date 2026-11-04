# Test Strategy for Angular

## Layers
| Layer | Scope | Angular flavor | Tooling |
|---|---|---|---|
| Unit — isolated | function / class / service / pipe / component class | `new X(mockDeps)` or `TestBed.inject` | Vitest (Angular default in recent versions) or Jest |
| Unit — shallow | component template with children mocked | TestBed + ng-mocks `MockComponent` | + ng-mocks / Spectator / Testing Library |
| Integration | container + real children, router, store effects | TestBed with real declarables, `HttpTestingController` | same runner; optionally a separate suffix/config (e.g. `*.i.spec.ts`) |
| Functional (E2E) | user journeys in a real browser | built app + mocked or real API | Playwright (+ playwright-bdd) |
| Visual | pixels of components/pages | screenshot comparison | Playwright `toHaveScreenshot` |
| Other | a11y, cross-browser, smoke, monkey, performance, security | | axe/Lighthouse, Playwright projects, k6, ZAP |

## Proportions
Pyramid guidance (e.g. ~70 % unit / 20 % integration / 10 % UI) is a heuristic, not law. Better question:
*"What risks exist and how can the system break?"* → cover each risk at the cheapest layer that catches it.
Anti-patterns: **ice-cream cone** (mostly manual/UI tests) and **hourglass** (many unit + UI, few integration).
Manual testing still has a place: UAT and first validation of new features.

## Tool choice rules
- One tool per role per repo (don't mix Jest and Vitest for the same purpose).
- Default stack: Vitest (Angular's current default unit runner) + Playwright for E2E; add Cucumber/playwright-bdd
  only when business stakeholders actually read or write the scenarios. Jest is fine where already established.
  Karma is deprecated upstream (Angular still supports it, Vitest is the default) → plan a migration (see angular-modernize).
  Jasmine itself is not deprecated.
- Mocking: ng-mocks (components/directives/pipes/modules), `vi.fn()`/`jest.fn()`, `provideHttpClientTesting()` +
  `HttpTestingController`; API mocks for E2E: Playwright `page.route`, ng-apimock, MSW, json-server.
- Template-heavy assertions are often cheaper in functional tests — don't double-cover.

## Development methods
| Method | Focus | Artifact |
|---|---|---|
| TDD | developer design; red → green → refactor | unit tests first |
| BDD | shared behavior language among PO/QA/dev | Gherkin features |
| ATDD | capturing exact acceptance requirements | automated acceptance tests |
| SDD (spec-driven) | spec as source of truth: idea → spec → review → tests → code → validation | spec + executable tests (pairs well with AI agents) |
| DDD | domain model & ubiquitous language | domain tests on entities/value objects/services |

## Suites & scripts
One option: name integration specs `*.i.spec.ts` and unit specs `*.spec.ts` (any clear convention works); split E2E into functional (`@func`) and visual (`@visual`) tags.
```json
{
  "test": "npm-run-all -s test:unit test:integration",
  "test:unit": "ng test -c unit --code-coverage",
  "test:integration": "ng test -c int --code-coverage",
  "e2e": "playwright test",
  "functional": "playwright test --grep @func",
  "visual": "playwright test --grep @visual"
}
```
Define `unit` / `int` configurations under `test.configurations` in `angular.json` (include/exclude globs).
Tag tests (smoke, commit-time, PR-time, nightly) so pipelines run the right subset.

## Coverage & quality of tests
- Thresholds ~80 % global (statements/lines/branches/functions) — fail the run below. 100 % is rarely worth it.
- Coverage ≠ effectiveness → **mutation testing** (Stryker: `@stryker-mutator/vitest-runner` / `jest-runner`)
  on critical domain logic; track mutation score.
- Publish lcov to CI/Sonar for trends; review the HTML report for untested hotspots.

## Other test types (checklist)
- **Accessibility**: axe (`@axe-core/playwright`), Lighthouse CI, angular-eslint template a11y rules; manual screen-reader passes.
- **Cross-browser**: core journeys on all supported browsers (Playwright projects: chromium, firefox, webkit, mobile);
  full regression on primary browser. Watch layout, date inputs, uploads, fonts, security restrictions.
- **Smoke**: after each deploy — app boots, main routes load, key APIs respond, login works.
- **Monkey/fuzz**: random interaction (gremlins.js); turn found crashes into deterministic regressions.
- **Performance**: Lighthouse CI, WebPageTest, k6 (see angular-performance).
- **Security**: RBAC checks, token expiry, cookie flags, XSS/CSRF, secrets in config/logs, dependency + container scans.
