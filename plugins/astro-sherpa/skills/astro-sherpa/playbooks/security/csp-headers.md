# CSP & Security Headers in Astro

## Built-in CSP (`security.csp`, stable since 6.0)
```js
export default defineConfig({
  security: {
    csp: {
      algorithm: 'SHA-256',                                   // or SHA-384 / SHA-512
      directives: ["default-src 'self'", "img-src 'self' https://images.example.com", "object-src 'none'", "base-uri 'self'"],
      scriptDirective: { resources: ["'self'"], hashes: [], strictDynamic: false },
      styleDirective: { resources: ["'self'"], hashes: [] },
    },
  },
});
```
- `csp: true` is enough to start: Astro hashes every bundled script and style per page and adds a
  `<meta http-equiv="content-security-policy">` with `script-src`/`style-src` to each page's `<head>`.
- `directives` adds other directives to every page; `resources` **replace** Astro's default sources — include `'self'` yourself.
- Hashes must start with `sha256-`/`sha384-`/`sha512-`. Since 7.1 hashes/resources take `{ kind: 'element' | 'attribute' | 'default' }`
  to target `*-src-elem` / `*-src-attr`; attribute sources may only be `'none'`, `'unsafe-hashes'`, `'unsafe-inline'`,
  `'report-sample'`. Browsers don't fall back to `script-src` once `-elem`/`-attr` sources exist — repeat default sources there.
- `strictDynamic: true` adds `'strict-dynamic'`, hashes every bundled script and emits an import map with integrity metadata
  (Chrome 127+, Firefox 138+, Safari 18+).
- Runtime additions per page/endpoint/middleware: `Astro.csp?.insertDirective()`, `insertScriptResource()`, `insertScriptHash()`,
  `insertStyleResource()`, `insertStyleHash()` (all accept `{ kind }` since 7.1).

### Limitations (check before enabling)
- Not active in `astro dev` — test with `astro build` + `astro preview`.
- `<ClientRouter />` view transitions aren't supported with Astro's CSP.
- Shiki's inline styles don't work with it (use `<Prism />`, or allow inline style attributes via an attribute-kind
  `'unsafe-inline'` style resource, with the trade-off stated).
- External scripts/styles need your own hashes/resources.
- Adding `'unsafe-inline'` to a directive makes Astro stop emitting hashes for it (security drops to `'unsafe-inline'`).
- Delivered as a `<meta>` tag: `frame-ancestors`, `report-uri`/`report-to` and `sandbox` are ignored in meta CSP — set those as
  HTTP headers at the host/CDN. Adapters with `staticHeaders: true` (Node, Netlify, Vercel) write headers such as CSP for
  prerendered pages into their output.

## Other headers (host/CDN or middleware)
- Static hosting: set HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`
  (CSP header) at the host: Cloudflare/Netlify `public/_headers`, Vercel `vercel.json` headers, nginx `add_header` (templates in
  `web-sherpa` (security)).
- On-demand responses: middleware can set headers on every response:
```ts
export const onRequest = defineMiddleware(async (_ctx, next) => {
  const res = await next();
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return res;
});
```
  Middleware doesn't run for static assets or (outside edge middleware modes) for prerendered pages at request time — use host headers there.
- `/_astro/*` responses: long immutable caching is fine; never long-cache HTML that carries per-request nonces or personal data.

## Rollout
Start with `csp: true` on a preview deploy, check the console for violations on every template (islands, embeds, analytics,
Shiki), add hashes/resources deliberately, then enforce. For report collection use a header-based `Content-Security-Policy-Report-Only`
at the host, since meta CSP can't report.
