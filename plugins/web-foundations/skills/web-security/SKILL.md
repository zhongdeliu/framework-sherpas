---
name: web-security
description: Framework-agnostic web frontend security. Use to map findings to OWASP Top 10 / ASVS, harden security headers and CSP, review XSS sinks (innerHTML, eval, postMessage, third-party scripts), design authentication and sessions (OIDC + PKCE, cookies, BFF, token storage), handle CSRF/CORS/open redirects, secure SSR (cross-request leaks, SSRF, caching), and run dependency and supply-chain security (npm audit, SBOM, SRI, secret scanning, pinned CI). Framework skills (angular-security, astro-security) hand off here for the baseline.
---

# web-security — Security Foundations

Mindset: the browser is untrusted; frameworks give safe defaults — most incidents come from bypassing them, weak token handling,
misconfiguration and supply chain. Frontend checks are UX; **server-side enforcement is the boundary**.

## Step 0 — Context
Framework (its sanitization model is the framework skill's job), SSR?, auth library and token storage, hosting config
(nginx/CDN headers), CI security steps.

## Workflow A — Review
1. Grep the generic sinks in `references/web-security-controls.md` (raw DOM sinks, `eval`, `postMessage`, dynamic redirects,
   runtime third-party scripts, secrets in client config); framework sinks come from the framework skill.
2. Read each hit; classify exploitable / risky pattern / false positive; trace whether data is user-controlled.
3. Auth end to end: flow type, token lifetime/storage/refresh, logout/revocation, guard ↔ API authz alignment, redirect validation.
4. HTTP: CSRF config vs backend, CORS assumptions, tokens attached only to own API origins.
5. SSR: host allowlists, proxy header trust, module-level state, caching of personalized HTML.
6. Report severity, OWASP category, one-sentence exploit scenario, concrete fix.

## Workflow B — Harden configuration
CSP (nonce or hash, report-only rollout first), Trusted Types, nginx/CDN headers, cookie flags, SRI, source map policy,
Permissions-Policy. Templates in `references/web-security-controls.md`; explain each directive in a line.

## Workflow C — Supply chain & pipeline
Lockfile + `npm ci`, `npm audit --omit=dev` gate with triage, Renovate/Dependabot, SBOM (CycloneDX) → Dependency-Track, pinned CI
actions, secret scanning (repo + build output), image scanning/signing. `references/web-security-baseline.md`.

## Severity guide
critical: exploitable XSS/auth bypass/secret exposure · high: risky pattern with plausible exploit, missing CSP on an app with rich
content, tokens in localStorage for sensitive apps · medium: missing headers, weak config · low: hardening opportunities.

## Guardrails
- Don't run active attacks/scans against systems the user doesn't own or hasn't authorized; suggest a ZAP baseline on their preview env.
- Never print discovered secrets in full — mask them and tell the user to rotate.

## References
- `references/web-security-controls.md` — XSS sinks, CSP/Trusted Types, SSR rules, CSRF/XSSI/CORS, auth & sessions, headers, build hardening.
- `references/web-security-baseline.md` — OWASP Top 10:2025 mapping, best-practice checklist, dependency governance, frontend security tests.
