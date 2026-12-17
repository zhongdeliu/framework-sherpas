# Web Security Controls (framework-neutral)

Mindset: the browser is an untrusted runtime. Frontend controls improve UX and add defense-in-depth;
**real enforcement is server-side** (authn, authz, validation, sessions, headers).

## 1. XSS & client-side injection
Frameworks escape bound values by default — incidents come from bypassing that. Framework-specific sinks are in the framework sherpa (`angular-sherpa`, `astro-sherpa`).
| Pattern | Risk | Fix |
|---|---|---|
| `element.innerHTML = …`, `document.write`, `insertAdjacentHTML`, `outerHTML` | raw DOM sink, no sanitization | framework bindings; sanitize with DOMPurify if HTML is required |
| Rich user HTML rendered as HTML | may strip/allow more than intended | sanitize server-side too (DOMPurify), restrict allowed tags |
| `eval`, `new Function`, string `setTimeout` | code injection | remove |
| `postMessage` listener without origin check | untrusted input | strict origin allowlist; explicit `targetOrigin` when sending |
| Web worker message handling without validation | untrusted boundary | validate inside worker; no tokens into workers |
| Dynamic `href`/redirect targets from user/query params | `javascript:` URLs, open redirect | URL sanitization; validate redirect targets |
| Third-party scripts injected at runtime | supply chain / XSS | governance, CSP, SRI, async/sandboxed |
Never build templates from user input or compile dynamic templates at runtime.

### CSP
- Strict baseline: `default-src 'self'; script-src 'self' 'nonce-<random>'; style-src 'self' 'nonce-<random>';`
  plus `object-src 'none'; base-uri 'self'; frame-ancestors 'none';` — nonces unique per request, generated at the edge behind a CDN.
  Static sites without a server: hash-based CSP instead of nonces.
- `Permissions-Policy` to disable unused features (camera, microphone, geolocation, payment, usb).
- Roll out with `Content-Security-Policy-Report-Only` + reporting endpoint first.

### Trusted Types
`require-trusted-types-for 'script'` + an allowlist of policy names blocks DOM-XSS sinks at the browser level. Check which policy
names your framework and libraries register before enforcing.

### SSR
- No server-side templating of user input; dynamic content only through framework bindings.
- Serialized state sent to the client is escaped — no custom serialization that bypasses it; validate user input before putting it there.
- Per-request CSP nonce.
- No module-level mutable state / global singletons holding user data (cross-request leaks).
- Personalized SSR responses: `Cache-Control: private, no-store` + `Vary` by auth state.
- SSRF: allowlist hosts the server may render for or fetch from; trust `X-Forwarded-*` only behind a proxy that overwrites them.

## 2. HTTP-level
- **CSRF**: tokens / double-submit cookie → header on mutating requests, validated by the backend; SameSite cookies + origin checks.
  Cross-origin calls need explicit tokens. Several apps on one domain → unique cookie names.
- **XSSI**: server prefixes JSON with `)]}',\n`; the client strips it.
- **CORS**: explicit origin/method/header allowlists; never `*` with credentials.
- API: server-side validation, schema checks, rate limits, size limits, non-leaky errors, TLS everywhere.

## 3. AuthN / AuthZ / sessions
- OAuth 2.1 / OIDC **Authorization Code + PKCE**; no custom login/token schemes; implicit flow is obsolete.
- Route guards are UX, not security. Backend checks role/permission **and object-level** access on every endpoint.
- Least-privilege scopes; separate admin paths.
- Prefer HttpOnly + Secure + SameSite cookies (or BFF pattern) over JS-readable tokens. Avoid long-lived tokens in
  `localStorage`/`sessionStorage`. Short-lived access tokens + rotating refresh tokens. Idle + absolute timeouts, revocation.
- Never log tokens (console, error trackers, telemetry payloads).
- Open redirects: validate `returnUrl`; allow relative paths only (or explicit allowlist).
- Service worker: minimal scope, worker script served `no-cache`, a kill switch, precache only app assets.
- Attach tokens only to your own API origins.

## 4. Headers (reverse proxy)
```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
# optional isolation: Cross-Origin-Opener-Policy: same-origin; Cross-Origin-Resource-Policy: same-origin
```
Frameworks that inject `<style>` tags at runtime or inline critical CSS break a nonce-less `style-src 'self'` — either a per-request
nonce (SSR/edge) or `style-src 'self' 'unsafe-inline'` as above. The framework sherpa says which applies.
Note: `add_header` in a `location` block replaces inherited headers — repeat or use `include`.

## 5. Build & supply chain (frontend-specific)
- Everything in client-side config/env files is public. No secrets in bundles; secret-scan build output (prerendered HTML too).
- Prerendered pages must not contain role-specific/draft/user data — load via authenticated APIs at runtime.
- SRI hashes for CDN-delivered bundles.
- Source maps not publicly served in prod.
- Pin CI actions/tooling; audit build deps; sign artifacts/images; SBOM.
