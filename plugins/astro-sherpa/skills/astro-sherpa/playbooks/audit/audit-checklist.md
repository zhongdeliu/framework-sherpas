# Astro Audit Checklist

Score each dimension **0–4**: 0 absent · 1 ad hoc · 2 partially established · 3 established & enforced · 4 exemplary/automated.
Every score needs evidence (file paths, counts, config excerpts). Weight dimensions by product context (SEO matters for public
sites; server checks only where routes are on-demand). Judge against the **installed** Astro version.

## Inventory (collect first)
- `package.json`: `astro` + `@astrojs/*` versions, UI frameworks, adapter, MDX/Markdoc/sitemap/rss/starlight, test tools
  (Vitest, Playwright), lint stack (`eslint-plugin-astro`, `prettier-plugin-astro`), `engines`/`packageManager`, lockfile.
- `astro.config.*`: `site`, `base`, `output`, `adapter`, `trailingSlash`, `build.format`, `integrations`, `experimental.*`,
  `cache`/`routeRules`, `security` (`checkOrigin`, `csp`), `session`, `env.schema`, `markdown.processor`, `i18n`, `image`, `prefetch`, `fonts`.
- Reserved files: `src/content.config.ts` vs `src/content/config.ts`, `src/live.config.ts`, `src/fetch.ts`, `src/middleware*`,
  `src/actions/`, `src/env.d.ts`, `src/pages/404.astro`/`500.astro`.
- `tsconfig.json` preset (`astro/tsconfigs/base|strict|strictest`); CI files; hosting config (`netlify.toml`, `vercel.json`,
  `wrangler.*`, `Dockerfile`, nginx); docs (README, ADRs).
Quick counts:
```bash
rg --files src/pages | wc -l                                   # route files
rg -l 'export const prerender\s*=\s*false' src | wc -l          # on-demand routes (static output)
rg -c 'client:load' src | awk -F: '{s+=$2} END {print s}'        # eager islands
rg -c 'client:(idle|visible|media|only)' src | awk -F: '{s+=$2} END {print s}'   # deferred islands
rg -c 'server:defer' src | awk -F: '{s+=$2} END {print s}'       # server islands
rg -l 'set:html' src | wc -l                                    # raw HTML sinks
rg -n '<img\s' src -g '*.{astro,mdx}' | wc -l                   # unoptimized images
rg --files -g '*.{test,spec}.{ts,js}' | wc -l                   # unit/e2e specs
```
If cheap and allowed: `npx astro info`, `npx astro check`, `npx astro build --timings` (writes `dist/`), `npm audit --omit=dev`,
`npm outdated`. Ask before long-running or networked commands.

## Context modules
**Content site (mostly static marketing/blog/catalog)** — weight 4 (content), 6 (performance), SEO; mark server dimensions N/A when
nothing is on-demand.
**Docs site (Starlight)** — check Starlight version vs Astro major, sidebar/i18n config, component overrides kept minimal,
search, link checking in CI, versioned docs strategy; many structure rules are owned by Starlight — don't penalize its conventions.
**App-like SSR (accounts, carts, dashboards)** — weight 5 (server) and 7 (security); check whether Astro still fits or whether
an SPA framework would serve the logged-in area better (say so as a strategic finding, not a defect).

## 1. Architecture & rendering
- [ ] Fit: product is content-driven, or interactive parts are contained in islands/server islands.
- [ ] Rendering strategy per route group is deliberate; on-demand routes have a request need; adapter configured.
- [ ] Server islands for personalized fragments instead of whole on-demand pages; fallbacks sized.
- [ ] Thin pages; `lib/` for data access; layouts own the shell; reserved files used as intended.
- [ ] `<ClientRouter />` justified; prefetch strategy deliberate; i18n routing configured if multilingual.
- [ ] Decisions documented (ADRs), especially rendering and hosting.

## 2. Code quality & tooling
- [ ] Strict tsconfig preset; `astro check` clean and in CI (TypeScript 6 pinned for it, or the TS 7.1+ content mapper).
- [ ] ESLint (`eslint-plugin-astro`) + Prettier (`prettier-plugin-astro`); hooks + CI enforce them.
- [ ] Props typed; consistent component anatomy; no deep relative imports; low `any`.
- [ ] Valid HTML (7.x compiler); no reliance on old whitespace behavior.

## 3. Islands & client JS
- [ ] Directive mix skewed toward `visible`/`idle`/`media`; every `client:load` justified.
- [ ] No directives on markup-only components; `client:only` with fallback; no function props.
- [ ] One primary UI framework; shared state via stores; processed scripts by default.
- [ ] JS per key page measured and within an agreed budget.

## 4. Content & SEO
- [ ] Collections with schemas for all structured content; Content Layer config; `astro/zod`.
- [ ] Explicit sorting, draft handling, references instead of duplication; images via `image()`.
- [ ] Markdown processor explicit where plugins are used; MDX components mapped deliberately.
- [ ] CMS/API content validated at the loader boundary; preview mode guarded.
- [ ] `site` set; SEO head component; canonical, sitemap, RSS, hreflang, structured data where relevant.

## 5. Server features
- [ ] Actions/endpoints validate input and authorize inside handlers; ActionError codes meaningful.
- [ ] Middleware ordered and typed; no pathname-string authorization; `locals` per request only.
- [ ] Sessions regenerated/destroyed correctly; driver fits deployment (shared for multi-instance).
- [ ] `astro:env` schema with secrets server-side; `validateSecrets` considered.
- [ ] Route caching (if used): provider, tags, invalidation path, nothing personalized cached.

## 6. Performance
- [ ] Core Web Vitals tracked (field data if available); Lighthouse on key templates.
- [ ] `<Image>`/`<Picture>`, LCP `priority`, responsive images; Fonts API or optimized self-hosting.
- [ ] Third-party scripts deferred or isolated; CSS size reasonable; prefetch helps rather than floods.
- [ ] Build time acceptable (`astro build --timings`); experimental build flags only with the caveat.
- [ ] Caching headers for `/_astro/*` (immutable) and HTML (revalidated).

## 7. Security
- [ ] No unreviewed `set:html`; JSON-LD escaped; redirect targets validated.
- [ ] No secrets in `PUBLIC_*`, client env, bundles or prerendered HTML.
- [ ] `checkOrigin` on; CSP (`security.csp` or host headers) and other security headers set.
- [ ] Remote image patterns narrow; dependency audit and update automation in place.

## 8. Testing
- [ ] Unit tests via `getViteConfig()`; `.astro` components via Container API (experimental) or E2E.
- [ ] Actions/endpoints/middleware tested; content schemas exercised by the build in CI.
- [ ] Playwright against `astro build` + `astro preview`; link checking; a11y (axe) on key templates.

## 9. Delivery & operations
- [ ] CI: install → lint → `astro check` → unit → build → E2E/preview smoke → deploy; caching of `node_modules/.astro`.
- [ ] Adapter matches the hosting runtime; Node version pinned to Astro's `engines`.
- [ ] `trailingSlash`/`build.format` match host redirects; 404/500 pages exist.
- [ ] Logs/errors observable on on-demand routes; `ASTRO_KEY` stable across instances when server islands are used.

## 10. Upgrade health & maintainability
- [ ] Astro major supported (current, or previous with security fixes only); upgrade cadence defined.
- [ ] No removed/renamed APIs for the target version (outdated-idioms list); graduated experimental flags removed.
- [ ] Integrations on versions compatible with the Astro major; no abandoned community integrations on critical paths.
- [ ] README/CONTRIBUTING accurate; content authoring documented for editors.
