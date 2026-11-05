---
name: angular-delivery
description: Ship and operate Angular applications. Use to create or improve CI/CD pipelines (GitHub Actions, Jenkins, GitLab, Azure DevOps) for Angular apps and libraries, Dockerize Angular with nginx (SPA fallback, caching, health checks, non-root), deploy to static hosting/CDN, serverless containers or Kubernetes/Helm, choose deployment strategies (rolling, blue-green, canary), set up runtime configuration and feature flags, publish npm libraries to registries, GitOps/Argo CD, and observability (logging, metrics, tracing, health checks, alerts, dashboards) for frontends.
---

# angular-delivery — CI/CD, Hosting & Operations

Principles: **build once, promote the same artifact**, config outside the bundle, pipeline is the only path to production,
fast feedback, observable releases with a rehearsed rollback.

## Step 0 — Context
CI system files, package manager + Node version pinning (`.nvmrc`, `packageManager`), test/e2e scripts, build output path
(`dist/<app>/browser` for application builder), SSR?, existing Dockerfile/nginx/Helm/IaC, target platform, environments,
how config differs per environment today (fileReplacements vs runtime config).

## Workflow A — CI/CD pipeline
1. Stages: install (`npm ci`, cached) → lint → typecheck → unit/integration (coverage) → audit → build once → E2E against built
   artifact → quality gate → package (image/npm) → deploy → smoke test.
2. Add concurrency cancel, timeouts, artifacts (reports, traces), failure notifications, least-privilege `permissions`, OIDC to cloud.
3. Library release: build lib → publish from `dist/<lib>` → tag; Conventional Commits + release automation.
4. Write the full workflow file for the user's CI system; template in `web-delivery`, Angular specifics in `references/angular-delivery.md`.

## Workflow B — Containerize & host
1. Pick hosting model (static+CDN default; containers when you need runtime control/SSR; K8s when the platform exists).
2. Multi-stage Dockerfile, unprivileged nginx, SPA fallback, cache headers, health endpoint, JSON logs to stdout.
3. Runtime config: `config.json` generated at container start or served by the platform; Angular loads it via `provideAppInitializer`.
4. K8s/Helm: hardened securityContext, probes, resources, ingress + TLS, values per env, policy checks.
Templates: `web-delivery`; Angular output paths and runtime config in `references/angular-delivery.md`.

## Workflow C — Release strategy
Choose rolling/blue-green/canary by risk; define health gates and automatic rollback; keep previous hashed assets available during
rollout; handle `ChunkLoadError` and service-worker updates; runtime feature flags with owners and removal dates.

## Workflow D — Observability
Error tracking with uploaded source maps, RUM (Core Web Vitals), correlation/trace ids from an interceptor, structured logs,
RED metrics at the edge, SLO-based alerts, dashboards as code. Practices in `web-delivery`, Angular hooks in `references/angular-delivery.md`.

## Guardrails
- Never put secrets in the repo, the image or the bundle; use the CI/platform secret store.
- Don't push, deploy, or modify shared infrastructure without explicit confirmation.

## Hand-offs
Pipelines, hosting models, nginx/Docker/K8s templates, deployment strategies, GitOps, IaC and observability → `web-delivery`.
If it isn't installed, apply general delivery practice.

## References
- `references/angular-delivery.md` — build output, CI typecheck, runtime config, libraries, `ng deploy`, feature flags, chunk/SW release handling, `ErrorHandler` + correlation interceptor.
