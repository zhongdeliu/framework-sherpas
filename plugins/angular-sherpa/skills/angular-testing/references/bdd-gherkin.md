# BDD with Gherkin, Cucumber & Playwright

## Flow
1. PO/BA draft the feature in Gherkin → 2. team enriches with scenarios (incl. edge/negative) →
3. agreement on the story via its feature → 4. scenarios run and fail → 5. implement steps + feature until green.
AI can draft scenarios from requirements, propose edge cases, flag ambiguity, generate data variations,
and spot duplicate steps — humans approve.

## Keywords
`Feature` · `Rule` (one business rule grouping scenarios) · `Scenario`/`Example` · `Given/When/Then/And/But` ·
`Background` (shared Givens) · `Scenario Outline` + `Examples` (data-driven) · secondary: `"""` doc strings,
`|` data tables, `@tags`, `#` comments.

## Cucumber + Playwright (playwright-bdd)
```ts
// playwright.config.ts
const testDir = defineBddConfig({ features: 'e2e/features/**/*.feature', steps: 'e2e/steps/**/*.ts' });
export default defineConfig({ testDir, reporter: [['html'], ['junit', { outputFile: 'results.xml' }]] });
```
```gherkin
@func @TEST-1234
Feature: User authentication
  Scenario: Registered user signs in
    Given Alice is a registered customer
    When she signs in with valid credentials
    Then she sees her dashboard
```
```ts
const { Given, When, Then } = createBdd(test);   // test = fixtures with page objects
When('she signs in with valid credentials', async ({ loginPage }) => loginPage.signIn(users.alice));
Then('she sees her dashboard', async ({ page }) => expect(page).toHaveURL(/dashboard/));
```
Script: `"e2e": "bddgen && playwright test"`. Steps call page objects; keep steps declarative and reusable.

## Traceability (example: Jira + Xray)
Acceptance criteria in the story → Xray Cucumber test linked to the story containing the Gherkin → tag scenarios
with issue keys (`@TEST-1234`) → CI imports Cucumber JSON results back into Xray (test plans, history, evidence).

## Writing good scenarios
- Explicit actor (Alice, the admin), consistent person; native team language allowed.
- **Declarative** (business intent) not imperative (clicks, field names). Features ≠ user stories (1:n is fine).
- Meaningful one-line names; descriptions when context is needed.
- Write scenarios before code, together (three amigos).
- Independent and deterministic; no hidden shared state.
- `Background` for shared setup; Scenario Outline sparingly (multiplies slow UI runs).
- Few scenarios per feature file; ≤ ~3 `And`s per Given/When/Then; one action per step, use `And`/`But` instead of conjunctions.
- Reuse/refactor step definitions into a shared step library; delete trivial scenarios covered elsewhere.
- Tags for purpose/level/frequency (`@smoke`, `@func`, `@visual`, `@nightly`); gherkin-lint + prettier-plugin-gherkin.
