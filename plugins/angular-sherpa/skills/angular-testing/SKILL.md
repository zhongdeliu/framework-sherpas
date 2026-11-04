---
name: angular-testing
description: Angular testing expert. Use to define a test strategy (pyramid, what to test where, coverage, mutation testing), write or fix unit/integration tests (Vitest, Jest, TestBed, ng-mocks, Spectator, harnesses, HttpTestingController, marble tests, signals), write Playwright E2E or visual tests (locators, page objects, API/clock mocking, flaky tests), set up BDD with Gherkin/Cucumber/playwright-bdd, organize test suites and scripts, or review test quality.
---

# angular-testing — Angular Testing

## Step 0 — Context
Detect runner (`vitest`, `jest`, `karma` in package.json / angular.json `test` builder), helpers (ng-mocks, Spectator, Testing Library),
E2E tool + config, coverage thresholds, zoneless (affects `fakeAsync` usage), standalone vs NgModule (TestBed setup style).
Write tests in the project's existing style and runner. Karma present → mention it's deprecated (angular-modernize) but don't migrate unasked.

## Workflow A — Strategy
1. Identify risks ("how can this break?") per feature: logic, integration seams, user journeys, visuals, a11y, performance, security.
2. Assign each risk to the cheapest layer that catches it (`references/test-strategy.md`); aim roughly 80/15/5 but argue from risk.
3. Define suites, naming (`*.spec.ts` unit, `*.i.spec.ts` integration, `@func`/`@visual` tags), scripts, CI stages, thresholds.
4. Output a short strategy doc + config snippets.

## Workflow B — Write unit/integration tests
1. Read the unit under test and its collaborators. Decide isolated vs shallow vs integration.
2. Test behavior via public API: inputs (`componentRef.setInput`), outputs, rendered DOM, service calls, state transitions.
3. Mock only side effects (HTTP via `provideHttpClientTesting`, storage, time, external services); use ng-mocks/harnesses, not `NO_ERRORS_SCHEMA`.
4. Cover happy path, edge cases, error paths; one concern per `it`; descriptive names; factories for data.
5. Async: fake timers / `fakeAsync` (zone apps) / `whenStable` (zoneless) / `TestScheduler` marbles for RxJS timing.
6. Run the tests and iterate until green; report what's covered and what isn't.
Patterns: `references/unit-integration.md`.

## Workflow C — E2E / visual
1. Journey-focused specs; page objects + fixtures; locators: role/label/test-id; no `waitForTimeout`.
2. Mock APIs with `page.route` or central mocks; keep a real-backend smoke suite; mock clock for time-based UI.
3. Visual: component-level screenshots, frozen time/fonts/viewport, masked volatile areas, animations disabled, thresholds.
4. Flaky test triage: reproduce with `--repeat-each`, check timing/state/selectors, fix root cause; retries only to surface flakiness.
Patterns: `references/e2e-playwright.md`. BDD: `references/bdd-gherkin.md`.

## Workflow D — Review test quality
Check: tests assert behavior, no logic in tests, no skipped/focused tests, precise matchers, independent tests, realistic data,
coverage of error paths, no duplicate coverage across layers, E2E locator/wait hygiene. Report like angular-review (severity + fix).

## References
- `references/test-strategy.md` — layers, proportions, tool choice, methods (TDD/BDD/ATDD/SDD), suites & scripts, coverage/mutation, other test types.
- `references/unit-integration.md` — doubles, isolated/shallow/integration patterns, signals, async, marbles, snapshot caveats, best-practice checklist.
- `references/e2e-playwright.md` — structure, locators, waiting, mocking, POM vs helpers, flaky tests, reporters, visual testing.
- `references/bdd-gherkin.md` — BDD flow, Gherkin keywords, playwright-bdd setup, Jira/Xray traceability, scenario-writing rules.
