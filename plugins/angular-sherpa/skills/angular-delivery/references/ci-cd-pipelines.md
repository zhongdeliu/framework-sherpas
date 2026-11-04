# CI/CD for Angular

## Terms
- **Continuous Integration** — every push builds + self-tests on a clean runner; mainline stays green.
- **Continuous Delivery** — every green build *can* go to prod with one action (manual release decision).
- **Continuous Deployment** — every green build *does* go to prod automatically.
- **Continuous Testing** — right tests at the right stage, shift-left (unit) to shift-right (monitoring, prod smoke), judged by business-risk coverage.
- **Continuous Automation** — infra, security, compliance as code too (GitOps, IaC, policy-as-code).
Angular prod builds are static assets → no Node runtime needed unless SSR.

## Reference pipeline (GitHub Actions)
```yaml
name: ci
on:
  pull_request:
  push: { branches: [main] }
concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }   # cancel superseded runs
permissions: { contents: read }
jobs:
  verify:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4            # use the current major; pin by SHA in hardened setups
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: npm }
      - run: npm ci
      - run: npm run lint                     # no --fix in CI
      - run: npx tsc -p tsconfig.spec.json --noEmit   # specs only; app + templates are type-checked by ng build (strictTemplates)
      - run: npm run test -- --coverage       # unit, then integration
      - run: npm audit --omit=dev --audit-level=high
      - run: npm run build                    # build ONCE
      - uses: actions/upload-artifact@v4
        with: { name: dist, path: dist/ }
  e2e:
    needs: verify
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/download-artifact@v4
        with: { name: dist, path: dist/ }
      - run: npm ci && npx playwright install --with-deps
      - run: npm run e2e                      # against the built artifact (served statically / container)
      - if: failure()
        uses: actions/upload-artifact@v4
        with: { name: playwright-report, path: playwright-report/ }
```
Order: fastest first (lint/typecheck/unit) → integration → build → E2E/visual → quality gate (Sonar) → package (image/npm) → deploy.
Jenkins equivalent: declarative `Jenkinsfile` with a Node+browsers Docker agent and the same stages; controller config via JCasC, legacy jobs via Jenkins Job Builder.
Library release: build lib → `npm publish` from `dist/<lib>` → tag `v<version>` (or semantic-release/release-please).

### GitHub Actions features to use
`actions/cache` / setup-node cache · artifacts for reports, coverage, traces · matrix (only where it adds value:
browsers, Node LTS versions) · `if: success()/failure()/always()` · secrets + environments with required reviewers ·
job `needs` + `outputs` · reusable workflows · status checks required by branch protection · notifications
(`if: failure()` → Teams/Slack webhook with branch, stage, link).

## CI best practices (checklist)
- Everything in VCS; fresh checkout builds without manual steps; pipeline as code, reviewed like code.
- Pin Node/package manager/CLI versions (`.nvmrc`, `packageManager` field), commit lockfile, immutable runner images.
- Ephemeral clean runners; cache dependencies + browser binaries with lockfile-hash keys.
- Every push/PR triggers CI; protected default branch requires green checks; no direct pushes.
- Short-lived branches, integrate daily; fix broken main immediately (top priority).
- Fail fast; parallelize independent jobs; explicit timeouts; cancel superseded runs.
- Upload artifacts/diagnostics; actionable notifications.
- **Build once, promote the same artifact.** Attach provenance (commit SHA, build id) + SBOM (CycloneDX).
- Shift security left: dependency audit, secret scanning (gitleaks), SAST (CodeQL/Sonar), license checks.
- Treat CI/CD as critical infra: least privilege, OIDC to cloud instead of long-lived keys, rotated creds, audit logs.
- Keep scripts small and tested; manual approvals with timeouts.
- Monitor pipeline duration/flakiness/queue times with SLOs.

## Continuous testing practices
Automate high-value, high-frequency scenarios; prioritize by business risk; stable prod-like env + deterministic
resettable data; isolated parallel tests; run locally what CI runs; flaky = defect with owner; selective runs per
PR + scheduled full regression (nightly); smoke tests after every deploy; feed production incidents back into tests.
Cross-browser & mobile emulation via Playwright `projects` (`devices['Pixel …']`, `devices['iPhone …']`);
`workers` + `fullyParallel`. Remote browsers: Selenium Grid (standalone or hub/nodes; Playwright via
`SELENIUM_REMOTE_URL`). Native apps: Appium. Real backends in tests: **Testcontainers** (`GenericContainer` +
`Wait.forHttp('/health')`), seeded DB containers — middle ground between mocks and shared staging.

## Continuous delivery practices
- Automate build → test → package → promote; approval gates only where compliance requires.
- **Decouple deploy from release**: feature flags, blue-green, canary, A/B.
- Pipeline is the only way to production (incl. hotfix fast-track).
- Same deployment mechanism for every environment; validate in production-like pre-prod.
- **Externalize config & secrets** (runtime config, secret stores) — no per-environment rebuilds.
- Smoke-test every deployment; monitor post-deploy; automated rollback on health thresholds (error rate, latency, KPIs).
- Rehearse rollback/hotfix; rollbacks via versioned artifacts/manifests; idempotent, immutable deployments.
- Backward-compatible API/DB changes (expand-and-contract).
- Governed artifact registry; SemVer; tag ↔ artifact traceability.
- Track DORA metrics: lead time, deployment frequency, change failure rate, MTTR.

## Delivery artifacts for Angular
npm library package · static assets (`dist/browser`) to CDN/object storage/static host · container image (nginx or
Node for SSR) · micro-frontend remote (remoteEntry / web-component bundle / single-spa) · PWA · Capacitor/Ionic or
Electron wrapper · archive (zip/tar) for legacy handoff · Helm chart / K8s manifests / GitOps repo entry.
Deploy options: static host, `ng deploy` builders, CI-driven promotion, container platform with rolling/blue-green/canary.

## Registries
`.npmrc` per project: `@my-org:registry=https://npm.pkg.github.com` + `//npm.pkg.github.com/:_authToken=${NPM_TOKEN}`.
Enterprise: Nexus / Artifactory proxy public npm + host private; Verdaccio lightweight. `npm outdated`, `npm audit` for governance.

## Feature flags
Runtime flags (JSON config or flag service, OpenFeature SDK) read by a `FeatureFlagService` → guards (`canMatch`),
structural directive, service switching. Build-time flags (`environment.ts`) need rebuilds — avoid for rollout control.
Every flag gets an owner + removal date; test both states; lint/scan for stale flags.

## Deployment strategies
| Strategy | How | Rollback | Use |
|---|---|---|---|
| Big bang | replace everything at once | hard | avoid |
| Rolling | replace instances gradually | redeploy old image | default on K8s |
| Blue-green | two prod envs, switch traffic | switch back | zero-downtime, fast rollback |
| Canary | small % of traffic first, widen with confidence | shift traffic back | risk-averse, real-load validation |
SPA specifics: keep old hashed assets available during rollout (users on old index.html lazy-load old chunks);
handle `ChunkLoadError` with reload prompt; service worker `SwUpdate` version handling.

## GitOps & continuous automation
- Git = desired state; app repo + environment-config repo; promote via PRs.
- **Pull-based** (Argo CD / Flux reconciling in-cluster) preferred over push-based (CI applying manifests):
  CI only builds/publishes and updates Git; the controller applies. Drift visible.
- Pin images by digest; pin action versions; policy-as-code gates (OPA/Kyverno); plan → review → apply for IaC;
  drift detection; staged infra rollouts; ephemeral PR environments; least-privilege automation accounts with
  just-in-time elevation; secrets in managers with rotation; backups + restore drills; chaos engineering once mature.
