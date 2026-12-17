# Angular Test Setup

Framework-neutral strategy (layers, proportions, methods, coverage, other test types), Playwright E2E/visual and BDD live in
`web-sherpa` (testing). This file covers the Angular side.

## Layers in Angular
| Layer | Angular flavor | Tooling |
|---|---|---|
| Unit — isolated | `new X(mockDeps)` or `TestBed.inject` | Vitest (Angular default in recent versions) or Jest |
| Unit — shallow | TestBed + ng-mocks `MockComponent` | + ng-mocks / Spectator / Testing Library |
| Integration | TestBed with real declarables, router, store effects, `HttpTestingController` | same runner; optionally `*.i.spec.ts` |

## Runner rules
- Vitest is Angular's current default unit runner; Jest is fine where already established.
- Karma is deprecated upstream (Angular still supports it, Vitest is the default) → plan a migration (see modernize playbook).
  Jasmine itself is not deprecated.
- Mocking: ng-mocks (components/directives/pipes/modules), `vi.fn()`/`jest.fn()`, `provideHttpClientTesting()` +
  `HttpTestingController`; E2E API mocks can also use ng-apimock.

## Suites & scripts with the Angular CLI
```json
{
  "test:unit": "ng test -c unit --code-coverage",
  "test:integration": "ng test -c int --code-coverage"
}
```
Define `unit` / `int` configurations under `test.configurations` in `angular.json` (include/exclude globs).

## Accessibility in Angular tests
angular-eslint template a11y rules in lint, axe in Playwright, CDK a11y utilities tested through behavior.
