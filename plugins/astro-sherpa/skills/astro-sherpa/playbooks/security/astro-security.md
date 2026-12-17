# Astro-Specific Security

Framework-neutral controls (generic XSS sinks, CSP basics, headers, CSRF/CORS, OIDC/sessions, supply chain) live in the
`web-sherpa` (security) skill. This file covers what Astro adds or changes.

## 1. Output & XSS
Astro escapes `{expressions}` by default. Incidents come from the escape hatches:
| Pattern | Risk | Fix |
|---|---|---|
| `set:html={value}` | raw HTML, no escaping | only constant/trusted HTML or HTML sanitized server-side (DOMPurify/sanitize-html); ESLint `astro/no-set-html-directive` |
| CMS/Markdown HTML rendered with `set:html` | stored XSS from editors or a compromised CMS | sanitize at the loader boundary; restrict allowed tags |
| JSON-LD `<script type="application/ld+json" set:html={JSON.stringify(data)}>` | `</script>` in a value breaks out | escape `<` (`.replace(/</g, '\\u003c')`) when any value comes from users/CMS |
| `<script define:vars={{ … }}>` / `is:inline` scripts with server data | values land in inline JS | pass via `data-*` attributes, read with `dataset` |
| `navigate(userInput)` / `Astro.redirect(param)` | open redirect, `javascript:` URLs | allow relative paths or an allowlist only |
| Framework island rendering raw HTML (`dangerouslySetInnerHTML`, `v-html`, `{@html}`) | same as `set:html` | same rules; check islands too |
| MDX/Markdown from untrusted authors | MDX executes components/JS at build | only trusted authors write MDX; untrusted content as plain Markdown |

## 2. Server surface (on-demand routes)
- **Actions** are public POST endpoints at `/_actions/<name>`: `input` schema + authorization **inside every handler**
  (`ctx.locals.user`, roles, ownership) + `ActionError`. Middleware gating (`getActionContext`, `calledFrom === 'rpc'`) is
  defense-in-depth only. `security.actionBodySizeLimit` (default 1 MB, 5.18+) caps bodies — raise deliberately for uploads.
- **Endpoints**: validate bodies/params with Zod; return 401/403/404 correctly; no secrets or stack traces in errors.
- **CSRF**: `security.checkOrigin` (default `true`) rejects cross-site form posts (`Sec-Fetch-Site`, falling back to `Origin`) on
  on-demand routes — never disable it to "fix" a form; fix the form origin instead. JSON APIs still need auth tokens/SameSite cookies.
- **Host header**: `security.allowedDomains` (5.14.2+) validates `X-Forwarded-Host`; unset means the header is ignored. Don't use
  `[{}]` (any domain) unless upstream already validates. `server.allowedHosts` restricts which hostnames dev/preview answer.
- **`src/fetch.ts` / middleware**: never authorize by string-matching the raw pathname — use a router (Hono) or check in the route.
- **Sessions**: `regenerate()` on login/privilege change, `destroy()` on logout; shared driver for multi-instance; session cookie
  flags per `web-sherpa` (security).
- **Server islands**: props are encrypted, not authorized — authorize inside the island; stable `ASTRO_KEY` (`astro create-key`)
  for multi-instance/rolling deploys and keep it secret; `security.serverIslandBodySizeLimit` (6.0+) caps POST bodies.
- **Route cache**: never cache responses that depend on `locals.user`/cookies under shared keys.

## 3. Secrets & config
- `astro:env` schema: secrets as `context: 'server', access: 'secret'` (never bundled); there are no client secrets by design.
- `PUBLIC_*` / `context: 'client'` values ship to the browser; `import.meta.env` is inlined at build (6.0+) — don't read secrets
  through it in code that might run on the client.
- Prerendered HTML is public: no drafts, roles or user data at build time; secret-scan `dist/`.
- Adapter specifics: Cloudflare secrets via `wrangler secret put` (local `.dev.vars`), Node adapter doesn't load `.env` (inject env
  at runtime), Vercel/Netlify env via their dashboards/CLIs.

## 4. Assets & SSRF
- `image.domains` / `image.remotePatterns` decide which remote hosts `/_image` will fetch and transform — keep them to exact hosts
  (avoid protocol-only patterns); redirects must also land on allowed hosts.
- `inferSize` fetches remote images at build/request time — only for allowed hosts.

## 5. Supply chain
Integrations run code at build and in dev: pin versions, prefer official/maintained integrations, review `astro add` changes,
`npm audit --omit=dev` + Renovate/Dependabot per `web-sherpa` (security).

## Red flags (grep)
`set:html`, `dangerouslySetInnerHTML|v-html|\{@html`, `checkOrigin:\s*false`, `allowedDomains:\s*\[\s*\{\s*\}\s*\]`,
`PUBLIC_\w*(SECRET|TOKEN|KEY|PASSWORD)`, `define:vars` on `<script>`, actions files without `locals`/`ActionError`,
`pathname\.startsWith` in `src/fetch.*`/middleware, `cache\.set\(` in files reading `locals.user`.
