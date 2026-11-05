# Sessions, Environment Variables & Route Caching

## Sessions (stable since 5.7)
- `Astro.session` (pages/components) and `context.session` (endpoints, actions, middleware): `get(key)`, `set(key, value)`,
  `regenerate()` (new ID — call after login/privilege change), `destroy()` (logout). Created on first use; values serialized
  with devalue.
- Type data in `src/env.d.ts`: `declare namespace App { interface SessionData { cart: string[] } }` (compile-time only — changing
  shapes breaks existing sessions at runtime; version or migrate them).
- Drivers: Node, Cloudflare and Netlify adapters configure a default driver; others need one:
  `session: { driver: sessionDrivers.lruCache({ max: 800 }) }` (`sessionDrivers` from `astro/config`), or a custom
  `{ entrypoint: new URL('./src/session-driver.ts', import.meta.url) }` (e.g. Redis via unstorage) when config must be read at runtime.
- `session: false` (7.2) removes sessions and the adapter's default driver (smaller edge bundles).
- Multi-instance deployments need a shared driver (Redis, KV) — the in-memory LRU is per process.

## Environment variables (`astro:env`)
```js
import { defineConfig, envField } from 'astro/config';
export default defineConfig({
  env: {
    schema: {
      PUBLIC_API_URL: envField.string({ context: 'client', access: 'public' }),
      API_URL: envField.string({ context: 'server', access: 'public', default: 'http://localhost:3000' }),
      CMS_TOKEN: envField.string({ context: 'server', access: 'secret' }),
      PAGE_SIZE: envField.number({ context: 'server', access: 'public', default: 20 }),
    },
  },
});
```
- Import from `astro:env/client` (public client vars) or `astro:env/server` (server vars, secrets — never bundled).
  Secret client variables don't exist by design.
- Secrets are validated when `astro:env/server` is imported; `env.validateSecrets: true` validates at dev start/build instead.
  Builds may need dummy secret values.
- `getSecret('NAME')` reads unlisted secrets. Not usable in `astro.config` (use `process.env` / Vite `loadEnv` there).
- Plain `import.meta.env`: only `PUBLIC_*` reaches the client; built-ins `MODE`, `PROD`, `DEV`, `BASE_URL`, `SITE`.
- Runtime values on SSR come from the server environment first (most adapters read `process.env`).

## Route caching (stable since 7.0)
```js
import { defineConfig, memoryCache } from 'astro/config';
export default defineConfig({
  cache: { provider: memoryCache() },
  routeRules: { '/api/[...path]': { swr: 600 }, '/products/[...slug]': { maxAge: 3600, tags: ['products'] } },
});
```
- Per request: `Astro.cache` / `context.cache` — `set({ maxAge, swr, tags, etag, lastModified })` (seconds), `set(false)` to opt
  out, `enabled` (false without a provider and in dev), `invalidate({ tags })` or `invalidate({ path })` (exact path).
- Merging: route rules first, then `cache.set()`; scalars last-write-wins, tags accumulate, latest `lastModified` wins.
- Live collection entries carry cache hints: `Astro.cache.set(entry)`.
- Test with `astro build && astro preview` — dev never caches. Without a provider `invalidate()` throws.
- Providers: `memoryCache()` (per process; best with the Node adapter). Experimental CDN providers: `cacheNetlify()`
  (`@astrojs/netlify/cache`), `cacheVercel()` (`@astrojs/vercel/cache`), `cacheCloudflare()` (`@astrojs/cloudflare/cache`).
- **Never cache personalized or authorized responses** under shared keys: `cache.set(false)` when `locals.user` is set, or keep
  personal parts in server islands.
- Invalidation flow: CMS webhook → authenticated endpoint → `context.cache.invalidate({ tags: ['products'] })`.
