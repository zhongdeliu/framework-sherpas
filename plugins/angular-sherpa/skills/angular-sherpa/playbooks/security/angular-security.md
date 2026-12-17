# Angular-Specific Security

Framework-neutral controls (generic XSS sinks, CSP basics, SSR rules, CSRF/CORS, auth & sessions, headers, supply chain) live
in `web-sherpa` (security). This file covers what Angular adds or changes.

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
| `ElementRef.nativeElement.innerHTML = …` and other raw DOM sinks | no sanitization | template bindings; `Renderer2`; `DomSanitizer.sanitize(SecurityContext.HTML, v)` |
| `[innerHTML]` with rich user content | sanitized but may strip/allow more than intended | sanitize server-side too (DOMPurify), restrict allowed tags |
| Dynamic `routerLink`/`href` from user/query params | `javascript:` URLs, open redirect | rely on URL sanitization; validate redirect targets |
Generic sinks (`eval`, `postMessage`, workers, third-party scripts) → `web-sherpa` (security).

### CSP in Angular
- Minimal Angular policy: `default-src 'self'; script-src 'self' 'nonce-<random>'; style-src 'self' 'nonce-<random>';`
  plus `object-src 'none'; base-uri 'self'; frame-ancestors 'none';`
- Nonce delivery: `ngCspNonce` attribute on the root element or the `CSP_NONCE` token. `"security": { "autoCsp": true }`
  (angular.json) generates hashes for inline **scripts only** — it doesn't cover styles and doesn't work with SSR.
- Static hosting: Angular injects component `<style>` tags at runtime and inlines critical CSS at build time, so a
  nonce-less `style-src 'self'` breaks the app. Either inject a per-request nonce (SSR / edge) for `script-src` and `style-src`,
  or keep `style-src 'self' 'unsafe-inline'` — optionally disable `optimization.styles.inlineCritical`.

### Trusted Types
`Content-Security-Policy: require-trusted-types-for 'script'; trusted-types angular angular#bundler` (+ `angular#unsafe-bypass`
if bypass APIs are used, `angular#unsafe-jit` for JIT compilation, `angular#unsafe-upgrade` for AngularJS hybrid apps).

### SSR
- TransferState is escaped by default — no custom serialization that bypasses it; validate user input before putting it there.
- No module-level mutable state / global singletons holding user data; use DI + `REQUEST`/`RESPONSE` tokens.
- SSRF: configure `security.allowedHosts` (angular.json) / `NG_ALLOWED_HOSTS` / `AngularNodeAppEngine({ allowedHosts })`;
  never `*` unless validated upstream. `trustProxyHeaders` / `NG_TRUST_PROXY_HEADERS` only behind a proxy that overwrites `X-Forwarded-*`.

## 2. HttpClient
- **XSRF**: HttpClient sends cookie `XSRF-TOKEN` → header `X-XSRF-TOKEN` on mutating same-origin/relative requests.
  Backend must issue and validate. `withXsrfConfiguration({ cookieName, headerName })` — unique cookie names when several apps share a domain.
  Absolute-URL / cross-origin calls are **not** covered → rely on SameSite cookies + CORS + explicit tokens.
- **XSSI**: HttpClient strips the `)]}',\n` prefix automatically.
- Interceptors attach tokens **only to own API origins**.

## 3. Auth in Angular
- Functional guards (`canActivate`, `canMatch`) are UX only; the backend enforces.
- Open redirects: validate `returnUrl` and navigate with `Router.navigateByUrl` on a parsed `UrlTree`.
- Service worker: `ngsw-worker.js` served `no-cache`, kill switch via `safety-worker.js`, precache only app assets.

## 4. Build
- `environment.ts` is public — no secrets in it.
- SRI for CDN-delivered bundles: `"subresourceIntegrity": true` in build options.
- Stay on a supported Angular major (no old or forked versions); see the version matrix (`references/version-matrix.md`).
