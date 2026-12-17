# Caching & Delivery Performance (Astro specifics)

Generic cache headers, compression, CDN and HTTP/2-3 guidance live in `web-sherpa` (performance).

## Static output
- `/_astro/*` (hashed JS/CSS/images/fonts): `Cache-Control: public, max-age=31536000, immutable` (the Node adapter sets this itself).
- HTML pages: `no-cache` / short `max-age` + ETag, so deploys show up immediately.
- `build.assetsPrefix` to serve `_astro/` from a CDN domain (upload `dist/_astro` to the matching path).

## On-demand output
- Route caching (7.0 stable): `cache: { provider }` + `routeRules` / `Astro.cache.set({ maxAge, swr, tags })`, invalidation by tag;
  experimental CDN providers for Netlify, Vercel, Cloudflare. Never cache personalized responses (details in the `server` playbook).
- Host features: Vercel `isr` (`expiration`, `bypassToken`, `exclude`), Netlify `cacheOnDemandPages` or per-page
  `CDN-Cache-Control`. Choose one caching layer per route to avoid double caching surprises.
- Server islands: personalized fragments separate from a cacheable page; keep island props small so GET (cacheable) is used.
- Streaming is on by default — expensive components lower in the page don't block the top; the Node adapter can disable it
  (`experimentalDisableStreaming`).

## Image delivery
- Static: images generated at build into `_astro/` (immutable).
- On-demand: `/_image` endpoint transforms per request — put a CDN in front, or use the host image service (Vercel `imageService`,
  Netlify Image CDN on by default, Cloudflare `imageService`).
