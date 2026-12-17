# Hosting & Adapters (Astro 7.x)

Generic hosting models, nginx/Docker/K8s templates and deployment strategies live in `web-sherpa` (delivery).

## Static output (no adapter)
- `astro build` → `dist/` (`outDir`). Any static host or CDN works.
- `build.format`: `'directory'` (default, `about/index.html` → `/about/`), `'file'` (`about.html` → `/about`), `'preserve'`.
  Pair `directory` with `trailingSlash: 'always'` and `file` with `'never'`. For prerendered pages the **host** decides slash
  handling — Astro can't enforce it, so configure the host to match canonical URLs.
- nginx for `directory` format: `try_files $uri $uri/index.html =404;` + `error_page 404 /404.html;` (no SPA fallback — every route
  is a real file). Cache `/_astro/*` immutable, HTML revalidated.
- Config `redirects` become meta-refresh pages on plain static hosts; adapters (Netlify, Vercel, Cloudflare) write real redirects.

## Adapters
| Adapter | Runtime | Key options / facts | Sessions default |
|---|---|---|---|
| `@astrojs/node` | Node | `mode: 'standalone'` (`node ./dist/server/entry.mjs`, serves `dist/client`) or `'middleware'` (export `handler` for Express/Fastify; you serve `dist/client`); `HOST`/`PORT` env; optional HTTPS via `SERVER_CERT_PATH`/`SERVER_KEY_PATH`; `bodySizeLimit` (1 GB); `staticHeaders`; doesn't load `.env` | filesystem |
| `@astrojs/cloudflare` (Workers) | workerd (dev, preview and prod) | Pages target removed (Workers only); optional `wrangler.jsonc`; bindings via `import { env } from 'cloudflare:workers'`; `imageService` (`'cloudflare-binding'` default, `'compile'`, `'passthrough'`, object form); `prerenderEnvironment: 'node'` if prerendering needs Node APIs; secrets via `wrangler secret put` / `.dev.vars`; `nodejs_compat` flag for `node:` imports; no CommonJS; `public/_headers`/`_redirects` | KV binding `SESSION` |
| `@astrojs/netlify` | Netlify Functions (+ Edge) | `middlewareMode: 'edge'`; Image CDN on by default (`imageCDN: false` to opt out); `cacheOnDemandPages`; skew protection (deploy ID injected for actions, islands, transitions, prefetch); `includeFiles`/`excludeFiles`; `staticHeaders` | Netlify Blobs |
| `@astrojs/vercel` | Vercel Functions (+ Edge middleware) | `isr` (`expiration`, `bypassToken`, `exclude`); `imageService`; `skewProtection` (Pro/Enterprise); `maxDuration`; `middlewareMode: 'edge'`; `webAnalytics` (old SDKs only); `staticHeaders` | none — configure a driver (e.g. Redis) |
Add with `npx astro add <node|cloudflare|netlify|vercel>`. Adapter majors track Astro majors — upgrade them together.

## Choosing
- Mostly static + a few dynamic routes → host's adapter (Netlify/Vercel/Cloudflare) or Node in a container.
- Enterprise Kubernetes / on-prem → `@astrojs/node` standalone in a container behind the existing ingress; static `dist/client` can
  also go to a CDN with `build.assetsPrefix`.
- Edge-first (global low latency, KV/D1/R2) → Cloudflare; check Node API needs and CommonJS deps first.
- Route cache: in-memory `memoryCache()` per Node process; CDN providers (experimental) for Netlify/Vercel/Cloudflare.

## Containers
- SSR image: multi-stage (prod deps / build / runtime), `ENV HOST=0.0.0.0 PORT=4321`, `CMD ["node", "./dist/server/entry.mjs"]`,
  non-root user, health endpoint (an endpoint route such as `/healthz` with `prerender = false`).
- Static image: build stage + nginx/httpd serving `dist/` with the try_files rule above.
- Inject env at runtime (the Node adapter doesn't read `.env`); `ASTRO_KEY` identical across replicas when server islands are used.
- Container hardening and K8s templates → `web-sherpa` (delivery).
