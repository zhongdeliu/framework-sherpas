# Rendering Strategy per Route (Astro 7.x)

Framework-neutral CSR/SSR/SSG trade-offs live in `web-sherpa` (architecture). This file maps them onto Astro.

## Fit check first
| Signal | Lean |
|---|---|
| Mostly content (marketing, docs, blog, catalog, portal), SEO/LCP matter | Astro — its sweet spot |
| Content site with a few interactive widgets (search, cart, configurator) | Astro + islands |
| Logged-in app, dense client state, offline, real-time collaboration (dashboards, inboxes, editors) | SPA framework (Angular, React…), or Astro only for the public shell |
| Docs site | Astro + Starlight |

## Options (pick per route, not per app)
| Strategy | How in Astro | Use when | Watch out |
|---|---|---|---|
| **Prerender (default)** | nothing to do; `output: 'static'` is the default | content that changes with deploys | build time grows with route count → incremental builds (exp) |
| **On-demand page/endpoint** | adapter + `export const prerender = false` | per-request data, auth, cookies, personalization | needs an adapter even for one route; headers/redirects only at page level (streaming) |
| **All on-demand** | `output: 'server'` + `export const prerender = true` on static pages | most routes need the request | only flips the default, adds no features |
| **Server island** | `<Comp server:defer>` + `slot="fallback"` | small personalized part of a static page (avatar, cart count, price) | adapter required; props must be serializable and small; see the `islands` playbook |
| **Client island** | framework component + `client:*` | interactivity | ships the framework runtime once per framework per page |
| **Route cache** | `cache: { provider }` + `Astro.cache.set({ maxAge, swr, tags })` or `routeRules` | expensive on-demand pages/APIs with shared responses | off in dev; never cache personalized responses; see the `server` playbook |
| **Live collection** | `src/live.config.ts` + `getLiveEntry()` on on-demand routes | content must be fresh per request (stock, prices) | no MDX, no image optimization, fetched per request unless cached |

## Decision rules
1. Start static. Make a route on-demand only for a concrete request need (cookie, header, auth, per-user data).
2. Static page + small dynamic part → server island before turning the whole page on-demand.
3. On-demand + expensive + shareable → route cache with tags; invalidate by tag on content change.
4. Fresh data on mostly-static pages → server island or a client fetch, not a full on-demand page.
5. Hybrid is normal: record the strategy per route group in an ADR (template in `web-sherpa` (architecture)).

## Adapters
Official: `@astrojs/node` (standalone or middleware mode), `@astrojs/cloudflare`, `@astrojs/netlify`, `@astrojs/vercel`.
Add with `npx astro add <name>`. The adapter decides the runtime (Node vs workerd/edge) — check runtime limits before choosing
libraries (Node APIs, file system, long-running work). Production hosting details → the `delivery` playbook.

## Build scale (static-heavy sites)
- `astro build --timings` (7.4) shows where build time goes.
- Experimental: `incrementalBuild` (reuse pages whose module graph and `cacheKey` are unchanged), `parallelPrerender` (worker threads),
  `collectionStorage: 'chunked'` for large content stores. Recommend only with the experimental caveat.
