# Angular-Specific Security

Mindset: the browser is an untrusted runtime. Frontend controls improve UX and add defense-in-depth;
**real enforcement is server-side** (authn, authz, validation, sessions, headers).

## 1. XSS
### Angular's model
- Templates are trusted code; bound values are untrusted data → escaped/sanitized automatically.
- Security contexts: **HTML** (`[innerHTML]`, sanitized), **Style** (sanitized), **URL** (`href`, `src`, sanitized),
  **Resource URL** (`<script src>`, `<iframe src>`, cannot be sanitized → must be trusted explicitly).
- AOT (default) prevents template injection. **Never** build templates from user input or JIT-compile dynamic templates.

### Red flags (grep for these)
| Pattern | Risk | Fix |
|---|---|---|
| `bypassSecurityTrust{Html,Style,Script,Url,ResourceUrl}` | disables sanitization | only for verified-safe, constant or allow-listed values; document + review; centralize in one audited service/pipe |
| `ElementRef.nativeElement.innerHTML = …`, `document.write`, `insertAdjacentHTML`, `outerHTML` | raw DOM sink, no sanitization | template bindings; `Renderer2`; `DomSanitizer.sanitize(SecurityContext.HTML, v)` |
| `[innerHTML]` with rich user content | sanitized but may strip/allow more than intended | sanitize server-side too (DOMPurify), restrict allowed tags |
| `eval`, `new Function`, string `setTimeout` | code injection | remove |
| `postMessage` listener without origin check | untrusted input | strict origin allowlist; explicit `targetOrigin` when sending |
| Web worker message handling without validation | untrusted boundary | validate inside worker; no tokens into workers |
| Dynamic `routerLink`/`href` from user/query params | `javascript:` URLs, open redirect | rely on URL sanitization; validate redirect targets |
| Third-party scripts injected at runtime | supply chain / XSS | governance, CSP, SRI, async/sandboxed |

### CSP
- Minimal Angular policy: `default-src 'self'; script-src 'self' 'nonce-<random>'; style-src 'self' 'nonce-<random>';`
  plus `object-src 'none'; base-uri 'self'; frame-ancestors 'none';`
- Nonce delivery: `ngCspNonce` attribute on the root element or the `CSP_NONCE` token. `"security": { "autoCsp": true }`
  (angular.json) generates hashes for inline **scripts only** — it doesn't cover styles and doesn't work with SSR. Unique per request; generate at the edge when behind a CDN.
- `Permissions-Policy` to disable unused features (camera, microphone, geolocation, payment, usb).
- Roll out with `Content-Security-Policy-Report-Only` + reporting endpoint first.

### Trusted Types
`Content-Security-Policy: require-trusted-types-for 'script'; trusted-types angular angular#bundler` (+ `angular#unsafe-bypass`
if bypass APIs are used, `angular#unsafe-jit` for JIT compilation, `angular#unsafe-upgrade` for AngularJS hybrid apps). Blocks DOM-XSS sinks at the browser level.

### SSR
- No server-side templating of Angular templates; dynamic content only via bindings.
- TransferState is escaped by default — no custom serialization that bypasses it; validate user input before putting it there.
- Per-request CSP nonce.
- No module-level mutable state / global singletons holding user data (cross-request leaks); use DI + `REQUEST`/`RESPONSE` tokens.
- Personalized SSR responses: `Cache-Control: private, no-store` + `Vary` by auth state.
- SSRF: configure `security.allowedHosts` (angular.json) / `NG_ALLOWED_HOSTS` / `AngularNodeAppEngine({ allowedHosts })`;
  never `*` unless validated upstream. `trustProxyHeaders` / `NG_TRUST_PROXY_HEADERS` only behind a proxy that overwrites `X-Forwarded-*`.

## 2. HTTP-level
- **CSRF/XSRF**: HttpClient sends cookie `XSRF-TOKEN` → header `X-XSRF-TOKEN` on mutating same-origin/relative requests.
  Backend must issue and validate. `withXsrfConfiguration({ cookieName, headerName })` — unique cookie names when several apps share a domain.
  Absolute-URL / cross-origin calls are **not** covered → rely on SameSite cookies + CORS + explicit tokens.
- **XSSI**: server prefixes JSON with `)]}',\n`; HttpClient strips it automatically.
- **CORS**: explicit origin/method/header allowlists; never `*` with credentials.
- API: server-side validation, schema checks, rate limits, size limits, non-leaky errors, TLS everywhere.

## 3. AuthN / AuthZ / sessions
- OAuth 2.1 / OIDC **Authorization Code + PKCE**; no custom login/token schemes; implicit flow is obsolete.
- Guards are UX, not security. Backend checks role/permission **and object-level** access on every endpoint.
- Least-privilege scopes; separate admin paths.
- Prefer HttpOnly + Secure + SameSite cookies (or BFF pattern) over JS-readable tokens. Avoid long-lived tokens in
  `localStorage`/`sessionStorage`. Short-lived access tokens + rotating refresh tokens. Idle + absolute timeouts, revocation.
- Never log tokens (console, error trackers, telemetry payloads).
- Open redirects: validate `returnUrl`; allow relative paths only (or explicit allowlist); use `Router.navigateByUrl` with parsed `UrlTree`.
- Service worker: minimal scope, `ngsw-worker.js` served `no-cache`, kill switch (`safety-worker.js`), precache only app assets.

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
Static hosting note: Angular injects component `<style>` tags at runtime and inlines critical CSS at build time, so a
nonce-less `style-src 'self'` breaks the app. Either inject a per-request nonce (SSR / edge) for `script-src` and `style-src`,
or keep `style-src 'self' 'unsafe-inline'` (as above) — optionally disable `optimization.styles.inlineCritical`.
Note: `add_header` in a `location` block replaces inherited headers — repeat or use `include`.

## 5. Build & supply chain (frontend-specific)
- `environment.ts` is public. No secrets in bundles; secret-scan build output (prerendered HTML too).
- Prerendered pages must not contain role-specific/draft/user data — load via authenticated APIs at runtime.
- SRI hashes for CDN-delivered bundles (`"subresourceIntegrity": true` in build options).
- Source maps not publicly served in prod.
- Pin CI actions/tooling; audit build deps; sign artifacts/images; SBOM.
