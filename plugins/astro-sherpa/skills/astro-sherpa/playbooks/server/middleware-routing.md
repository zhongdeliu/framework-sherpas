# Middleware, Routing & the Request Pipeline

## Middleware (`src/middleware.ts`)
```ts
import { defineMiddleware, sequence } from 'astro:middleware';
const auth = defineMiddleware(async (context, next) => {
  context.locals.user = await getUser(context.cookies.get('sid')?.value);
  return next();
});
const headers = defineMiddleware(async (_ctx, next) => {
  const res = await next();
  res.headers.set('X-Frame-Options', 'DENY');
  return res;
});
export const onRequest = sequence(auth, headers);      // named export, not default
```
- `context.locals` (= `Astro.locals`) is per request; set properties, never replace the object. Type it in `src/env.d.ts`
  (`declare namespace App { interface Locals { user: User | null } }`).
- Runs at build time for prerendered pages too (no real request headers/cookies then) — guard request-dependent logic.
- Runs for 404s (adapter-dependent) and before 500 pages unless middleware itself failed.
- Rewrites: `context.rewrite('/login')` re-runs the full pipeline; `next('/login')` rewrites in place without re-running
  middleware but rebuilds the Request — a consumed body (forms/actions) then throws; use `Astro.rewrite()` in the page for forms.
- Sessions aren't available in edge middleware.

## Routing essentials
- Dynamic: `[slug].astro`, rest `[...path].astro`; static routes need `getStaticPaths()` (params aren't decoded — `decodeURI`);
  on-demand routes read `Astro.params` and allow only one rest param.
- Priority: reserved routes → more segments → static over dynamic → named over rest → prerendered over on-demand dynamic →
  endpoints over pages → file routes over config redirects → alphabetical.
- `_`-prefixed files/folders are excluded from routing.
- Config redirects: `redirects: { '/old': '/new', '/blog/[...slug]': '/articles/[...slug]' }` (301 default; object form with
  `status`); static output uses meta refresh unless the adapter writes host redirects. External destinations allowed (5.2).
- Pagination: `paginate(items, { pageSize })` in `getStaticPaths()` → `page` prop (`data`, `currentPage`, `lastPage`, `url.*`).
- Custom `src/pages/404.astro` (built to `404.html`) and `src/pages/500.astro` (on-demand pages only; receives an `error` prop).

## Advanced routing — `src/fetch.ts` (7.0)
- Reserved request entrypoint: default export `{ fetch(request) } satisfies Fetchable` (`Fetchable` type from `astro`);
  `fetchFile` config renames it, `fetchFile: null` disables it.
- Default pipeline order: trailing-slash normalization → redirects → sessions → actions → user middleware → pages → i18n → caching.
- `astro()` from `astro/fetch` runs the whole pipeline; wrap it for pre/post processing:
  `const state = new FetchState(request); const res = await astro(state);`. Individual steps: `actions`, `middleware`, `pages`,
  `i18n`, `notFound()` (7.4, before `pages()`).
- Hono: `astro/hono` exports Hono middleware (`actions()`, `middleware()`, `pages()`, `i18n()`, `notFound()`) — export a Hono app
  as default and use Hono routing for auth guards (`app.use('/dashboard/*', requireAuth)`).
- Never authorize by string-matching the raw pathname (`startsWith('/dashboard')`): it isn't guaranteed to match the route Astro
  resolves, so the check can be bypassed. Guard with a router that owns matching (Hono) or check inside the route.
- Cloudflare: `finalize()` / `cf` from `@astrojs/cloudflare/fetch` (7.3); the Hono middleware applies them.
- Use `src/fetch.ts` for request-level composition (auth gateways, proxies, custom routing); keep ordinary cross-cutting logic in
  `src/middleware.ts`.
