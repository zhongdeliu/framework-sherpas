---
name: web-testing
description: Framework-agnostic frontend testing. Use to define a test strategy (risk-based layers, pyramid proportions, coverage thresholds, mutation testing, TDD/BDD/ATDD/SDD), write or fix Playwright E2E and visual tests (locators, fixtures, page objects, API/clock mocking, flaky tests, reporters), set up BDD with Gherkin/Cucumber/playwright-bdd, plan a11y/cross-browser/smoke/security test types, or review test quality. Framework skills (angular-testing, astro-testing) hand off here for strategy and E2E; use this directly for framework-independent testing questions.
---

# web-testing — Testing Foundations

## Step 0 — Context
Detect unit runner (Vitest/Jest), E2E tool + config, BDD setup, coverage thresholds, CI stages. Write tests in the project's
existing style. Framework-specific unit/component testing (TestBed, Container API…) belongs to the framework skill if installed.

## Workflow A — Strategy
1. Identify risks per feature ("how can this break?"): logic, integration seams, journeys, visuals, a11y, performance, security.
2. Assign each risk to the cheapest layer that catches it (`references/test-strategy.md`); proportions are a heuristic, argue from risk.
3. Define suites, naming, tags (`@func`, `@visual`, `@smoke`), scripts, CI stages, thresholds.
4. Output a short strategy doc + config snippets.

## Workflow B — E2E / visual
1. Journey-focused specs; page objects + fixtures; locators: role/label/test-id; no `waitForTimeout`.
2. Mock APIs with `page.route` or central mocks; keep a real-backend smoke suite; mock the clock for time-based UI.
3. Visual: component-level screenshots, frozen time/fonts/viewport, masked volatile areas, animations disabled, thresholds.
4. Flaky triage: reproduce with `--repeat-each`, check timing/state/selectors, fix the root cause; retries only surface flakiness.
Patterns: `references/e2e-playwright.md`.

## Workflow C — BDD
Only when stakeholders read or write scenarios: declarative Gherkin, playwright-bdd wiring, shared step library, traceability
to the issue tracker. `references/bdd-gherkin.md`.

## Workflow D — Review test quality
Tests assert behavior, no logic in tests, no skipped/focused tests, precise matchers, independent tests, realistic data, error paths
covered, no duplicate coverage across layers, E2E locator/wait hygiene. Report with severity, `file:line` and fix.

## References
- `references/test-strategy.md` — layers, proportions, tool choice, methods, suites & scripts, coverage/mutation, other test types.
- `references/e2e-playwright.md` — structure, locators, waiting, mocking, POM vs helpers, flaky tests, reporters, visual testing.
- `references/bdd-gherkin.md` — BDD flow, Gherkin keywords, playwright-bdd setup, Jira/Xray traceability, scenario-writing rules.
