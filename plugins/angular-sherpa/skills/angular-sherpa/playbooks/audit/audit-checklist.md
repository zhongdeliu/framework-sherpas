# Angular Audit Checklist

Score each dimension **0–4**: 0 absent · 1 ad hoc · 2 partially established · 3 established & enforced · 4 exemplary/automated.
Every score needs evidence (file paths, counts, config excerpts). Weight dimensions by product context (e.g. SEO matters
only for public apps; SSR checks only if SSR is used).

## Inventory (collect first)
- `package.json`: Angular/CLI/TS/RxJS/zone.js versions, state lib, UI lib, test runner(s), lint stack, package manager (`packageManager`, lockfile).
- `angular.json` / `project.json` (Nx): builder (`@angular/build:application` vs webpack), budgets, SSR/prerender, i18n, schematics defaults, `subresourceIntegrity`, `security.autoCsp`/`allowedHosts`.
- `tsconfig*.json`: `strict`, `angularCompilerOptions.strictTemplates`, path aliases.
- `src/main.ts` / `app.config.ts`: standalone vs NgModule bootstrap, `provideZonelessChangeDetection`, `provideHttpClient(withInterceptors, withFetch)`, hydration, router features.
- Lint config (`eslint.config.*` / `.eslintrc*`), Prettier, Stylelint, husky/lint-staged, commitlint.
- Tests: `*.spec.ts` count vs components/services count; e2e folder; Playwright/Cypress config; coverage thresholds.
- CI: `.github/workflows`, `Jenkinsfile`, `.gitlab-ci.yml`, `azure-pipelines.yml`.
- Delivery: `Dockerfile`, nginx conf, Helm/K8s manifests, IaC.
- Docs: README, CONTRIBUTING, CHANGELOG, `docs/adr`, architecture docs, Storybook, Compodoc.
Quick counts: components, services, routes (lazy vs eager), `@Component` vs `OnPush` (≤v21) or vs `Eager`/`Default` (v22+), `*.spec.ts`.

## Context module — Angular Elements / embedded widgets
Apply when `createCustomElement` is present (the app ships as a custom element into a host shell, CMS or other framework).
Re-weight: routing, SSR, SEO and page-level security headers usually belong to the host — mark them N/A and say so.
- [ ] Ownership documented: what the host provides (CSP, auth token, error tracking, fonts, global styles) vs what the widget owns.
- [ ] Bundle: one script per widget is normal, but it is paid by every host page — budgets set, bundle analyzed, `@defer` instead of lazy routes.
- [ ] Change detection: zone.js in a widget patches the *host* page's async APIs and can clash with other widgets → OnPush, then zoneless.
- [ ] Style isolation: `ViewEncapsulation.ShadowDom` on the root (or strict prefixing); design-system styles imported once; no global leakage either way.
  With ShadowDom, global CSS and fonts from the host don't apply — check DS theming and `@font-face` handling.
- [ ] Contract: element inputs/attributes and emitted events typed, versioned and documented; tolerant of being created/destroyed repeatedly
  (no state leaks across instances in root services; subscriptions torn down).
- [ ] Naming/caching: fixed bundle names (`outputHashing: none`) need `Cache-Control: no-cache` + ETag, or a manifest with hashed names.
- [ ] CORS for the static bundle is explicit (no credentials with `*`); no secrets in the bundle; tokens received from the host stay in memory.
- [ ] Failure mode: the widget renders a fallback when config/token is missing and never breaks the host page (errors caught at bootstrap).
- [ ] Integration tests run the widget inside a real or simulated host (shell simulator, Playwright).

## 1. Architecture & structure
- [ ] Feature-based (or clearly layered) structure; one concept per file; no type-based top-level dumping grounds.
- [ ] Feature boundaries: public APIs (`index.ts`), no deep cross-feature imports, lint-enforced boundaries (Nx/Sheriff/eslint-plugin-boundaries).
- [ ] `core/` singletons vs `shared/` dumb reusables respected; shared has no feature deps.
- [ ] Routes lazy-loaded per feature; standalone-first or deliberate NgModule use.
- [ ] Container/presentational split; components thin; services single-responsibility.
- [ ] DTO ↔ domain mapping at API boundary; generated clients from OpenAPI/GraphQL schema.
- [ ] Workspace model fits org (standalone/monorepo/multi-repo/MFE) with justification.
- [ ] Architecture documented (C4/arc42), ADRs for key decisions.

## 2. Code quality & conventions
- [ ] `strict` + `strictTemplates`; `any` count low and justified.
- [ ] ESLint (typescript-eslint, angular-eslint incl. template a11y, rxjs plugin) clean; Prettier; Stylelint.
- [ ] Hooks + CI enforce lint/format; Conventional Commits.
- [ ] Style guide consistently applied (naming, member order, `protected`/`readonly`, control flow).
- [ ] Sonar/quality gate; duplication, complexity under control; dead code removed.

## 3. Reactivity & state
- [ ] Clear rule for signals vs RxJS; interop via `toSignal`/`toObservable`.
- [ ] No nested subscribes; teardown on every manual subscription; subjects private.
- [ ] State placed at narrowest scope; single source of truth; derived state computed; request status modeled.
- [ ] State library justified by complexity (SignalStore / NgRx / none) and used consistently.
- [ ] Forms typed; custom controls via CVA.

## 4. Performance
- [ ] OnPush coverage (≤v21: % with OnPush; v22+: % without explicit `Eager`); zoneless or zone hot-path discipline.
- [ ] Budgets configured and passing; bundle analyzed; no heavy eager deps.
- [ ] `@defer` for non-critical UI; virtual scroll for long lists; `track` by id.
- [ ] `NgOptimizedImage`; fonts optimized; third parties deferred.
- [ ] Rendering strategy per route (SSR/SSG/CSR) fits product; hydration enabled with SSR.
- [ ] HTTP caching/compression/CDN config correct; no duplicate API calls.
- [ ] Lighthouse CI / RUM Core Web Vitals tracked.

## 5. Security
- [ ] No unreviewed `bypassSecurityTrust*`, raw DOM sinks, dynamic templates, `eval`.
- [ ] No secrets in `environment.ts`/bundles; source maps not public.
- [ ] Auth via OIDC + PKCE; token storage strategy sound; guards + server-side authz.
- [ ] XSRF config fits backend; CORS strict; open-redirect protection on `returnUrl`.
- [ ] Security headers (CSP w/ nonce or autoCsp, HSTS, nosniff, frame-ancestors, Referrer-Policy, Permissions-Policy); Trusted Types considered.
- [ ] SSR: `allowedHosts`, no cross-request state, private caching of personalized HTML.
- [ ] `npm audit`/Dependabot/Renovate; SBOM; pinned CI actions; image scanning.

## 6. Testing
- [ ] Strategy matches risk; pyramid/trophy proportions sensible (unit ≫ integration > E2E).
- [ ] Modern runner (Vitest default, Jest fine) — Karma flagged (deprecated upstream); Jasmine alone is not a finding.
- [ ] Specs test behavior (not just "should create"); ng-mocks/harnesses instead of `NO_ERRORS_SCHEMA`.
- [ ] Coverage thresholds enforced (~80 %); mutation testing on core domain (bonus).
- [ ] E2E with Playwright: role/test-id locators, page objects, no hard waits, API mocking strategy, flaky tracking.
- [ ] Visual and a11y tests (axe) for design-system/critical pages.

## 7. Delivery & operations
- [ ] CI on every PR: lint → typecheck → unit → build → E2E; fail fast; caching; concurrency cancel.
- [ ] Build once, promote; runtime config instead of per-env builds.
- [ ] Container: multi-stage, non-root, pinned base, health check, scanned; nginx SPA fallback + cache headers.
- [ ] Deployment strategy (rolling/blue-green/canary) + rollback; smoke tests after deploy.
- [ ] Observability: error tracking with source maps, RUM, correlation ids, dashboards, alerts tied to SLOs.
- [ ] Feature flags runtime-based with lifecycle.

## 8. UX, accessibility & styling
- [ ] Design system / component library; tokens; consistent patterns.
- [ ] All UI states designed (loading, empty, error, offline, permission).
- [ ] a11y: semantic HTML, keyboard, focus, contrast, labels; template a11y lint; axe in CI.
- [ ] CSS architecture: methodology, global vs local separation, no `::ng-deep` sprawl, logical properties, container queries where useful.
- [ ] i18n approach matches requirements (build-time vs runtime).

## 9. Maintainability & upgrade health
- [ ] Angular version within supported window (active/LTS — e.g. v20 LTS ends 2026-11-28); upgrade cadence defined. Class guards/resolvers are a modernization nit, not a deprecation.
- [ ] Deprecated APIs in use (NgModules-only patterns, `@angular/animations`, Karma, webpack builder, `HttpClientModule`, `withFetch()` on v22+, `ComponentFactoryResolver`, `ngOnChanges`-heavy input handling).
- [ ] Dependency freshness (`npm outdated`), abandoned packages, duplicated libs.
- [ ] README/CONTRIBUTING/CHANGELOG present and accurate.
