# Headless CMS Integration & SEO Basics

## CMS patterns
| Pattern | How | Freshness | Notes |
|---|---|---|---|
| Build-time loader | custom loader (or the CMS's community loader) in `src/content.config.ts` | on rebuild | publish webhook → CI/host rebuild; use `meta` + digests for incremental syncs |
| Live collection | live loader in `src/live.config.ts` on on-demand routes | per request (+ route cache) | needs an adapter; cache hints → `Astro.cache`; tag invalidation from a CMS webhook endpoint |
| SDK in pages | fetch in page frontmatter or `lib/` | per build or per request | no schema validation unless you add it — prefer a loader |
| CMS integration | the CMS's Astro integration (e.g. visual editing) | varies | check maintenance and Astro major support before adopting |
Rules: validate CMS data with a Zod schema at the boundary; map CMS shapes to your own types in `lib/` or the loader; keep API
tokens in `astro:env` secrets (server context); preview/draft mode on on-demand routes guarded by a secret or session — never
expose drafts in prerendered output. Static CMS (Markdown in git, e.g. CloudCannon-style editors) fits `glob()` directly.

## Docs sites
Starlight (`@astrojs/starlight`) gives navigation, search, i18n and docs components on top of content collections — prefer it
over a hand-built docs site; customize through its config and component overrides.

## SEO checklist
- `site` set in `astro.config` (absolute URLs, canonical, sitemap, RSS depend on it).
- One SEO head component in the base layout: `<title>`, meta description, canonical (`new URL(Astro.url.pathname, Astro.site)`),
  Open Graph/Twitter tags, `hreflang` alternates for i18n (`getAbsoluteLocaleUrlList()`), `lang` on `<html>`.
- Sitemap: `npx astro add sitemap` → `sitemap-index.xml` (+ chunks); `filter` to drop private pages, `i18n` option for locales,
  `serialize` for per-page values. It doesn't list dynamic on-demand routes — add them via `customPages`. Reference it from
  `robots.txt` or a `<link rel="sitemap">`.
- RSS: `@astrojs/rss` in `src/pages/rss.xml.js` (`GET(context)` → `rss({ title, description, site: context.site, items })`);
  `rssSchema` to validate feed fields in the collection schema; auto-discovery `<link rel="alternate" type="application/rss+xml">`.
- Structured data: JSON-LD via `<script type="application/ld+json" set:html={JSON.stringify(data)} />` — only with data you control
  (escape `</script>` sequences if any value comes from users/CMS).
- `trailingSlash` and `build.format` consistent with canonical URLs and the host's redirects.
- Images with `alt`, dimensions, and `priority` on the LCP image; content rendered in HTML (not `client:only`).
