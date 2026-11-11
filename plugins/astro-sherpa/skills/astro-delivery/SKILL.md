---
name: astro-delivery
description: Ship and operate Astro sites. Use to choose hosting and an adapter (static, @astrojs/node standalone or middleware, Cloudflare Workers, Netlify, Vercel), configure build.format/trailingSlash and redirects for the host, containerize Astro (static nginx or Node SSR images), write CI/CD pipelines for Astro (astro check, build, preview E2E, caching node_modules/.astro, prebuilt deploys), handle environments, secrets and ASTRO_KEY, skew protection, ISR and CDN caching, structured logging and health checks.
---

# astro-delivery — Hosting, CI/CD & Operations

Principles: **static where possible, one build promoted when possible**, host-matched URL rules, secrets in the platform, every
deploy smoke-tested.

## Step 0 — Context
Astro version, `output`, adapter + version, routes with `prerender = false`, server islands, sessions, route cache config, `site`/
`base`/`trailingSlash`/`build.format`, existing CI files, host config (`netlify.toml`, `vercel.json`, `wrangler.*`, Dockerfile,
nginx), environments and how config differs per environment.

## Workflow A — Choose hosting
Static unless routes need a request. Then pick the adapter by runtime and platform with `references/hosting-adapters.md`
(Node in containers for enterprise/K8s, Cloudflare for edge, Netlify/Vercel for managed). State runtime constraints (Node APIs,
CommonJS, session driver, body limits) and what each adapter gives by default (images, sessions, skew protection).

## Workflow B — Configure for the host
`build.format` + `trailingSlash` + host rules aligned with canonical URLs; redirects via config (adapter) or host files; headers
(`staticHeaders`, `_headers`, `vercel.json`, nginx); image service; env and secrets; `ASTRO_KEY` for server islands.

## Workflow C — CI/CD pipeline
Stages and caching from `references/ci-operations.md`: lockfile install → lint → `astro check` (TypeScript 6) → unit → build once
(`--timings` artifact) → E2E on the built output → deploy prebuilt → smoke. Write the full workflow for the user's CI system using
the reference pipeline in `web-delivery` and the Astro steps here.

## Workflow D — Containerize
Static: build stage + nginx (`try_files $uri $uri/index.html =404`). SSR: Node adapter standalone, multi-stage, non-root, runtime env,
health endpoint. Hardening, Helm/K8s → `web-delivery`.

## Workflow E — Operate
Structured logs via `logHandlers.json()`, error tracking, health endpoint, cache invalidation tied to content publishing,
preview deployments with correct `site`.

## Guardrails
- Never put secrets in `PUBLIC_*`, the repo, the image or prerendered HTML.
- Don't deploy, push, or change shared infrastructure without explicit confirmation.
- Experimental CDN cache providers are opt-in — say so.

## Hand-offs
Reference pipelines, container hardening, K8s/Helm, deployment strategies, GitOps, observability → `web-delivery`. Caching APIs →
`astro-server`; performance of delivery → `astro-performance`. If a skill isn't installed, apply general delivery practice.

## References
- `references/hosting-adapters.md` — static output and URL rules, adapter comparison, choosing, containers.
- `references/ci-operations.md` — pipeline stages, caching, environments/secrets/`ASTRO_KEY`, releases and skew, observability.
