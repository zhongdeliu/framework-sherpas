---
name: angular-security
description: Angular and web frontend security expert. Use to review or harden an Angular app against XSS (sanitization, bypassSecurityTrust, innerHTML, Trusted Types), configure CSP and security headers, design authentication/authorization and token storage (OIDC + PKCE, cookies, BFF, guards), handle CSRF/XSRF, CORS, open redirects, SSR security (allowedHosts, SSRF, cross-request leaks), service worker risks, secrets in environment files, dependency and supply-chain security (npm audit, SBOM, SRI), or map findings to OWASP Top 10 / ASVS.
---

# angular-security — Angular Security

Mindset: the browser is untrusted; Angular gives strong XSS defaults — most incidents come from bypassing them, weak token
handling, misconfiguration and supply chain. Frontend checks are UX; **server-side enforcement is the boundary**.

## Step 0 — Context
Angular version (autoCsp/allowedHosts availability), SSR?, auth library (angular-oauth2-oidc, angular-auth-oidc-client, MSAL, custom),
token storage, HTTP setup (`withXsrfConfiguration`, interceptors), hosting config (nginx/CDN headers), CI security steps.

## Workflow A — Security review of code
1. Run the probes (`bypassSecurityTrust`, `innerHTML`, `nativeElement`, `document.`, `eval`, `localStorage` + token, `postMessage`,
   `environment*.ts` secrets, dynamic `href`/`returnUrl`, `window.open`) — Angular red flags in `references/angular-security.md`, generic sinks in `web-security`.
2. Read each hit; classify: exploitable / risky pattern / false positive. Trace whether data is user-controlled.
3. Check auth flow end to end: login flow type, token lifetime/storage/refresh, logout/revocation, guard + API authz alignment, redirect validation.
4. Check HTTP: XSRF config vs backend, CORS assumptions, interceptor attaching tokens **only to own API origins**.
5. SSR: allowedHosts, trustProxyHeaders, module-level state, caching of personalized HTML, TransferState contents.
6. Report findings with severity, OWASP category, exploit scenario (one sentence), and concrete fix.

## Workflow B — Harden configuration
Produce ready-to-use config: CSP (nonce via `autoCsp`/`ngCspNonce`/`CSP_NONCE`, report-only rollout first), Trusted Types policy names,
nginx/CDN security headers, cookie flags, `subresourceIntegrity`, source map policy, Permissions-Policy. Angular parts in
`references/angular-security.md`, header and cookie templates in `web-security`; explain each directive in a line.

## Workflow C — Supply chain & pipeline
Lockfile + `npm ci`, `npm audit --omit=dev` gate with triage, Renovate/Dependabot, SBOM (CycloneDX) → Dependency-Track, pinned CI actions,
secret scanning (repo + build output), image scanning/signing. Details in `web-security`.

## Severity guide
critical: exploitable XSS/auth bypass/secret exposure · high: risky pattern with plausible exploit, missing CSP on app with rich content,
tokens in localStorage for sensitive apps · medium: missing headers, weak config · low: hardening opportunities.

## Guardrails
- Don't run active attacks/scans against systems the user doesn't own or hasn't authorized; suggest ZAP baseline on their preview env.
- Never print discovered secrets in full — mask them and tell the user to rotate.

## Hand-offs
OWASP mapping, generic XSS sinks, CSP/header templates, CSRF/CORS, auth & sessions, supply chain and security tests → `web-security`.
If it isn't installed, apply general web security practice.

## References
- `references/angular-security.md` — Angular XSS model, security contexts, red flags, Angular CSP/Trusted Types, SSR/SSRF, HttpClient XSRF/XSSI, auth in Angular, build.
