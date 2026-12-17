# Server playbook — Server Features

Principle: **static unless a request is needed; validate and authorize on the server, every time.**

## Step 0 — Context
Astro version, adapter and its runtime (Node vs workerd/edge), `output`, routes with `prerender = false`, `src/actions/`,
`src/middleware.ts`, `src/fetch.ts`, `session` and `cache` config, `env.schema`, `src/env.d.ts` (`App.Locals`, `App.SessionData`).

## Workflow A — Add server behavior
| Need | Use |
|---|---|
| Mutation from your own UI (form, button) | Action (`playbooks/server/endpoints-actions.md`) |
| Webhook, feed, file, API for third parties | Endpoint |
| Auth/user lookup, headers, logging for many routes | Middleware (`playbooks/server/middleware-routing.md`) |
| Request-level composition, gateways, Hono routing | `src/fetch.ts` (7.0+) |
| Per-user state across requests | Session (`playbooks/server/sessions-env-cache.md`) |
| Config and secrets | `astro:env` schema |
| Expensive shared on-demand responses | Route cache + tags |
Steps: make the route on-demand (adapter!), validate input with `astro/zod`, authorize inside the handler, type `locals`, return
proper status codes, set headers/redirects at page level.

## Workflow B — Auth flow (typical)
Middleware resolves the user from a session/cookie into `locals` → pages/actions/endpoints check `locals.user` and roles/ownership →
login regenerates the session ID, logout destroys it → protected pages are on-demand and excluded from route caching.
Identity provider, cookie flags and OIDC details → `web-sherpa` (security).

## Workflow C — Caching on-demand pages
Provider in config → `routeRules` for broad defaults → `Astro.cache.set()` for specifics → tags per content type → webhook endpoint
invalidates by tag → verify with `astro build && astro preview` and response headers.

## Debugging checklist
- `prerender = false` route 404s/fails at build → no adapter.
- Headers/cookies/redirect ignored → set in a component instead of the page (streaming).
- `locals` undefined in a 500 page → middleware threw.
- Request body "already used" → `next('/path')` rewrite after reading the body; use `Astro.rewrite()`.
- Session lost between instances → in-memory driver in a multi-instance deployment.
- Cache never hits → dev mode, no provider, `cache.set(false)` from a personalized branch, or varying cookies.
- Secret missing at build → `astro:env/server` import validates secrets; provide build-time dummies or `getSecret()`.

## Guardrails
- Actions and endpoints are public — never rely on hidden UI or middleware-only gating for authorization.
- Never cache personalized responses publicly; never put secrets in `context: 'client'` or `PUBLIC_*` variables.
- Edge runtimes: check Node API availability and session support before choosing libraries.

## Hand-offs
Rendering decisions → the `architect` playbook; security review/CSP → the `security` playbook and `web-sherpa` (security); hosting/adapters in production →
the `delivery` playbook and `web-sherpa` (delivery). If `web-sherpa` isn't installed, apply general server-side web practice.

## References
- `playbooks/server/endpoints-actions.md` — on-demand basics, endpoints, actions (forms, results, middleware integration), action security.
- `playbooks/server/middleware-routing.md` — middleware, locals typing, rewrites, routing rules and priority, redirects, `src/fetch.ts` + Hono.
- `playbooks/server/sessions-env-cache.md` — sessions and drivers, `astro:env`, route caching and invalidation.
