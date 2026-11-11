---
name: astro-security
description: Astro security expert. Use to review or harden an Astro site against XSS (set:html, JSON-LD, define:vars, raw HTML in islands, MDX from untrusted authors), secure actions, endpoints, middleware and src/fetch.ts (authorization, input validation, checkOrigin CSRF protection, allowedDomains, body size limits), configure Astro's CSP (security.csp, hashes, strictDynamic, Astro.csp runtime API, limitations) and security headers per host, handle secrets with astro:env, sessions, server island keys (ASTRO_KEY), remote image allowlists, and integration supply-chain risk.
---

# astro-security — Astro Security

Mindset: Astro escapes output by default and prerenders most pages — incidents come from escape hatches (`set:html`), public
server endpoints (actions are public!), secrets leaking into client bundles or prerendered HTML, and misconfiguration.
**Server-side enforcement is the boundary.**

## Step 0 — Context
Astro version (CSP stable since 6.0), `output`/adapter, routes with `prerender = false`, `src/actions/`, `src/middleware*`,
`src/fetch.*`, `security` config, `env.schema`, session config, server islands, `image` remote config, hosting headers
(`public/_headers`, `vercel.json`, nginx).

## Workflow A — Security review
1. Run the red flags in `references/astro-security.md` (and generic sinks from `web-security`); read each hit; classify
   exploitable / risky / false positive; trace whether data is user- or CMS-controlled.
2. Every action/endpoint: schema, authorization in the handler, correct status codes, body limits.
3. Middleware/`src/fetch.ts`: auth resolution, no pathname-string authorization, `locals` typing.
4. Secrets: `astro:env` usage, `PUBLIC_*`, client components, prerendered HTML, `dist/` secret scan.
5. Caching and islands: nothing personalized cached publicly; server islands authorize; `ASTRO_KEY` handling.
6. Report: severity, OWASP category, one-sentence exploit scenario, fix, AS-* rule ID.

## Workflow B — Harden configuration
CSP via `security.csp` (check the limitations in `references/csp-headers.md` first: ClientRouter, Shiki, meta-only delivery),
host-level headers for what meta CSP can't do, `checkOrigin` on, `allowedDomains` set when behind proxies, narrow
`image.remotePatterns`, session cookie flags, `env.validateSecrets`. Deliver ready-to-use config; explain each directive in a line.

## Workflow C — Supply chain
Pinned integrations, review of `astro add` changes, lockfile + `npm ci`, audit gate, Renovate/Dependabot, SBOM → `web-security`.

## Severity guide
critical: exploitable XSS, missing authorization on an action/endpoint, secret in client bundle or prerendered HTML ·
high: `set:html` with CMS content unsanitized, `checkOrigin: false`, personalized response cached · medium: missing CSP/headers,
wide remote image patterns · low: hardening opportunities.

## Guardrails
- Don't run active attacks/scans against systems the user doesn't own or hasn't authorized; suggest a ZAP baseline on a preview env.
- Never print discovered secrets in full — mask them and tell the user to rotate.

## Hand-offs
OWASP mapping, header templates, auth/OIDC/session design, supply chain → `web-security`. Action/middleware mechanics →
`astro-server`. If a skill isn't installed, apply general web security practice.

## References
- `references/astro-security.md` — output/XSS escape hatches, server surface (actions, CSRF, hosts, sessions, islands, cache), secrets, SSRF, supply chain, red flags.
- `references/csp-headers.md` — `security.csp` config, kinds, strictDynamic, runtime API, limitations, headers per host, rollout.
