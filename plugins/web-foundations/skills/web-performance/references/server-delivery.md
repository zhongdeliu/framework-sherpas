# Web Server & Delivery Performance

Server/CDN config can cancel out every bundle-size win. Treat it as frontend performance engineering.

## Fallback routes
- nginx `try_files $uri $uri/ /index.html;`; CDNs: custom error document / catch-all rewrite to the shell with 200.
- Declare `/api` (proxy) locations **before** the SPA fallback.
- Missing static files (`*.js`, images) must still 404, not return index.html (otherwise "Unexpected token <" chunk errors).
- Correct `Content-Type` + `X-Content-Type-Options: nosniff`. Avoid redirect chains before the app loads.

## Caching headers
| Resource | Policy |
|---|---|
| hashed bundles/styles/fonts/images (`main.abc123.js`) | `public, max-age=31536000, immutable` |
| `index.html`, other non-hashed entry points | `no-cache` (or `max-age=0, must-revalidate`) + ETag |
| service-worker script + manifest, runtime `config.json` | `no-cache` |
| non-hashable resources | ETag / Last-Modified → 304 |
```nginx
etag on;
location / { try_files $uri $uri/ /index.html; add_header Cache-Control "no-cache, must-revalidate"; }
location ~* \.(?:css|js|woff2|png|jpg|jpeg|svg|webp|avif)$ { add_header Cache-Control "public, max-age=31536000, immutable" always; }
```
Careful: a `json` extension rule must not catch service-worker manifests or `config.json`. Keep old hashed assets during rollouts.

## CDN & edge
Hashed assets cached a year; entry points revalidated; TTLs per content type; dynamic data seconds–minutes only when privacy allows;
invalidation via hashing + purge on deploy; deliberate cache keys (query, cookies, auth, `Accept-Language`, image variants),
`Vary: Origin` for CORS responses. **Never cache personalized/authorized HTML or API responses** without explicit segmentation.

## Compression
Brotli for HTML/CSS/JS/JSON/SVG (Gzip fallback); don't recompress JPEG/PNG/WebP/AVIF/MP4/ZIP/PDF; compress once at the right layer
(CDN or ingress); precompress at build (`gzip_static on`, brotli_static, Gzipper); verify `Content-Encoding` + `Vary: Accept-Encoding`.
```nginx
gzip on; gzip_vary on; gzip_min_length 1024; gzip_static on;
gzip_types text/css text/javascript application/javascript application/json application/manifest+json image/svg+xml text/plain text/xml font/ttf font/otf;
```

## Transport
HTTP/2 (`http2 on`) and HTTP/3/QUIC (`listen 443 quic reuseport; http3 on; Alt-Svc h3`), TLS 1.2/1.3, session cache, OCSP stapling,
keep-alive tuning. Affects TTFB/loading, not runtime INP.

## CORS preflights
Preflight (extra round trip) triggers: non-simple method, non-safelisted headers (`Authorization`, custom trace/tenant headers),
non-simple `Content-Type` (e.g. `application/json`). Mitigate: **same-origin `/api/*` routing via CDN/reverse proxy** (best),
`Access-Control-Max-Age` for preflight caching, explicit origin allowlist.

## SSR serving
SSR adds server CPU and can raise TTFB when blocked on slow APIs → cache rendered routes where safe, stream, hydrate with transfer
state, parallelize independent API calls, render shell + load non-critical data client-side. Scale: load balancer + health checks,
stateless instances (external session/cache), autoscale on p95/p99 latency + saturation (not averages), right-size for render cost,
rolling/blue-green with connection draining.

## API latency (backend side of frontend perf)
Fix N+1 / slow queries / missing indexes; aggregate or batch calls (without oversized payloads); idempotent GET
client-side request dedup/caching with invalidation; optimistic UI for low-risk actions; pagination + compact payloads; edge-cache stable public reads
(config, reference data) with TTL.
