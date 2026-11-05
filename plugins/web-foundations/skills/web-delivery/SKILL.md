---
name: web-delivery
description: Framework-agnostic delivery and operations for web frontends. Use to create or improve CI/CD pipelines (GitHub Actions, Jenkins, GitLab, Azure DevOps), containerize with nginx (SPA fallback, caching, health checks, non-root), deploy to static hosting/CDN, serverless containers or Kubernetes/Helm, choose deployment strategies (rolling, blue-green, canary), set up runtime config and feature flags, GitOps/Argo CD, IaC, FinOps, and observability (logs, metrics, tracing, health checks, alerts, dashboards). Framework skills (angular-delivery, astro-delivery) hand off here for the generic parts.
---

# web-delivery — Delivery & Operations Foundations

Principles: **build once, promote the same artifact**, config outside the bundle, pipeline is the only path to production,
fast feedback, observable releases with a rehearsed rollback.

## Step 0 — Context
CI system files, package manager + Node pinning (`.nvmrc`, `packageManager`), test/e2e scripts, build output dir (framework skill
knows it), SSR?, existing Dockerfile/nginx/Helm/IaC, target platform, environments, how config differs per environment today.

## Workflow A — CI/CD pipeline
1. Stages: install (cached) → lint → typecheck → unit/integration (coverage) → audit → build once → E2E against the built artifact →
   quality gate → package (image/npm) → deploy → smoke test.
2. Concurrency cancel, timeouts, artifacts (reports, traces), failure notifications, least-privilege `permissions`, OIDC to cloud.
3. Library release: build → publish → tag; Conventional Commits + release automation.
4. Write the full workflow for the user's CI system from `references/ci-cd-pipelines.md`.

## Workflow B — Containerize & host
1. Hosting model: static + CDN by default; containers for runtime control/SSR; K8s when the platform exists.
2. Multi-stage Dockerfile, unprivileged nginx, SPA fallback, cache headers, health endpoint, JSON logs to stdout.
3. Runtime config generated at container start or served by the platform — one image for all environments.
4. K8s/Helm: hardened securityContext, probes, resources, ingress + TLS, values per env, policy checks.
Templates: `references/hosting-containers.md`.

## Workflow C — Release strategy
Rolling/blue-green/canary by risk; health gates and automatic rollback; keep previous hashed assets during rollout; chunk-load
error handling; runtime feature flags with owners and removal dates.

## Workflow D — Observability
Error tracking with uploaded source maps, RUM (Core Web Vitals), correlation/trace ids, structured logs, RED metrics at the edge,
SLO-based alerts, dashboards as code. `references/observability.md`.

## Guardrails
- Never put secrets in the repo, the image or the bundle; use the CI/platform secret store.
- Don't push, deploy, or modify shared infrastructure without explicit confirmation.

## References
- `references/ci-cd-pipelines.md` — terms, GitHub Actions reference pipeline, CI/CD/continuous-testing practices, artifacts, registries, feature flags, deployment strategies, GitOps.
- `references/hosting-containers.md` — hosting models, static hosting essentials, nginx config, Dockerfile, image practices, Kubernetes/Helm, IaC, Twelve-Factor, FinOps.
- `references/observability.md` — logging, metrics, tracing, health checks, alerts, dashboards, practices.
