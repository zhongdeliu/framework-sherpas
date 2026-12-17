# CI/CD & Operations for Astro

Reference pipelines, release strategies, GitOps and observability practice live in `web-sherpa` (delivery).

## Pipeline stages (Astro specifics)
1. Install with the lockfile (`npm ci` / `pnpm install --frozen-lockfile` / `bun install --frozen-lockfile`); Node pinned to Astro's
   `engines` (22.23.4+ on current 7.4.x — check `node_modules/astro/package.json`).
2. Lint (`eslint-plugin-astro`) + format check (`prettier-plugin-astro`).
3. Type check: `astro check` — needs `@astrojs/check` + **TypeScript 6** (as of Nov 2026 the CLI refuses TypeScript 7.0 and announces
   `astro check` deprecation; experimental alternative for TS 7.1+: `@astrojs/ts-content-mapper` + `tsc --noEmit --runExternalCode`).
4. Unit tests (Vitest via `getViteConfig()`).
5. `astro build` once (add `--timings` and keep the output as an artifact). Content schemas and the 7.x compiler fail the build on
   invalid data/HTML — that's a quality gate for free.
6. E2E against the built output (`astro preview` or the adapter's server), link check, axe.
7. Deploy the same `dist/` (or the host's prebuilt output, e.g. `vercel deploy --prebuilt`, `wrangler deploy`, `netlify deploy`).
8. Smoke test the deployed URL (status, key pages, `/sitemap-index.xml`).
Cache between runs: package manager cache + `node_modules/.astro` (content layer data store, image cache, fonts, experimental
incremental build cache).

## Environments & config
- Build-time vs runtime: `PUBLIC_*` and `context: 'client'` values are baked into the build; server values can come from the runtime
  environment (most adapters read `process.env`; Cloudflare uses bindings/`cloudflare:workers`; the Node adapter doesn't load `.env`).
- Fully static sites need a build per environment when client-visible config differs; on-demand sites can promote one build if all
  environment-specific values are server-side.
- Cloudflare: `CLOUDFLARE_ENV=<env> astro build && wrangler deploy` (build per environment).
- Secrets only in the platform secret store; `env.validateSecrets: true` to fail fast at startup.
- Server islands across instances/regions/rolling deploys: one stable `ASTRO_KEY` (`astro create-key`) in the build environment.

## Releases
- Skew protection (Netlify, Vercel) keeps actions, server islands, view transitions and prefetch requests on the deploy that served
  the page; elsewhere keep old `/_astro/*` assets during rollouts and expect brief mismatches.
- Previews per PR (host preview deployments) with `site`/`base` set correctly so canonical URLs and sitemaps don't point at production.
- Route cache invalidation as part of content publishing (webhook → endpoint → `cache.invalidate({ tags })`), not deploys.

## Observability
- Logger (stable 7.0): `logger` config with `logHandlers.json()` (or `logHandlers.compose(logHandlers.console(), logHandlers.json())`)
  from `astro/config` for structured logs on on-demand routes; custom handlers via `logger: { entrypoint }`.
- Errors: `src/pages/500.astro` (on-demand pages, receives `error`) for users; an error tracker SDK initialized in middleware or the
  adapter entry for engineers; never expose stack traces.
- Health: a tiny on-demand endpoint (`/healthz`) for container probes; `/_astro/status` is dev-server only.
- RUM/CWV, RED metrics, alerts and dashboards → `web-sherpa` (delivery) / `web-sherpa` (performance).
