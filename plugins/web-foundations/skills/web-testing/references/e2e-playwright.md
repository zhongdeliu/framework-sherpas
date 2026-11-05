# Functional & Visual Tests with Playwright

## Structure
```
e2e/                      (or projects/<app>/e2e/ in multi-project workspaces)
  playwright.config.ts
  fixtures/   index.ts    # test.extend: page objects, mocked clock, auth state
  pages/      orders.po.ts
  helpers/    login.ts
  mocks/      orders.json
  specs/      orders.spec.ts
```
Use fixtures (`test.extend`) to inject page objects and setup; `storageState` for logged-in sessions.

## Locator priority
1. `getByRole(role, { name })` (accessibility-first) · `getByLabel` · `getByPlaceholder`
2. `getByTestId('submit-btn')` (`data-testid`, configurable via `testIdAttribute`)
3. `getByText` only for intentional, stable copy
4. CSS — short, semantic; never deep chains or generated classes
✗ XPath · ✗ IDs added only for tests · ✗ `nth()` without reason

## Waiting
Auto-waiting actions + web-first assertions (`await expect(locator).toBeVisible()`, `toHaveURL`, `toHaveCount`).
**Never** `waitForTimeout()`. Explicit waits only for domain signals: `waitForURL`, `waitForResponse`, loader hidden.

## Mocking
- API: `page.route('**/api/v1/orders', r => r.fulfill({ json }))`; patch real data with `route.fetch()` + `fulfill`.
- Centralized mocks (MSW, or the framework's mock server) keep specs focused on behavior.
- Browser APIs: `page.addInitScript()` before load.
- Time: `page.clock.setFixedTime()` (default), `clock.install()` + `fastForward/tick` for timers; put in fixtures.
- Policy: mock in most functional tests; keep a **smoke suite against a production-like environment with real data**.

## Page objects vs helpers
| | Page Object | Helper function |
|---|---|---|
| Models | a page/major component | a workflow (login, checkout, seed data) |
| Holds | locators + interactions | orchestration across pages/APIs |
Rules: one PO class per file; tests call PO methods (not raw locators); **no assertions in POs**; navigation
methods return the next PO; model meaningful pages, not every fragment.

## Flaky tests
Causes: timing, shared state, brittle selectors, unstable env, test-order coupling. Flaky = worse than none.
Fix root cause (determinism, isolation, better signals). `retries` in CI only to *surface* flakiness (marked flaky
in report), never to hide it. Quarantine = tracked tech debt.

## Practices
- Each test navigates to its page in `beforeEach`; files independent (parallel workers, any order).
- Given-When-Then structure; no logic in tests; no try/catch around assertions; `async/await` throughout.
- Don't duplicate unit-level coverage; focus on big-picture journeys (login, checkout, multi-step submit, permissions).
- Route-navigation suite for main paths and permission behavior.
- Lint with eslint-plugin-playwright.
- Reporters: `list`/`dot` locally; `html` + `junit`/`blob` in CI (merge shards); traces/screenshots/videos `on-first-retry`; allure-playwright for history.
- Debug: VS Code Playwright extension, `--ui`, `--debug` (Inspector), trace viewer. Playwright MCP for AI-assisted authoring/triage.

## Visual tests
Cycle: baseline → run → compare → triage (intended change vs visual bug) → update baseline.
```ts
await expect(page.getByTestId('order-summary')).toHaveScreenshot('order-summary-default.png', {
  animations: 'disabled', mask: [page.getByTestId('avatar')], maxDiffPixelRatio: 0.01,
});
```
Practices: descriptive names; component-level shots + few page-level ones (avoid full-page); freeze time/timezone/locale;
fixed viewport, DPR, browser version, color scheme (run in Docker image for consistency); packaged fonts, wait for
`document.fonts.ready`; mask volatile areas; disable animations; explicit diff thresholds; review diffs in PRs and
document baseline updates; Git LFS for large baseline sets; map to design-system component states (Storybook +
test runner works well); run on every PR or nightly.
