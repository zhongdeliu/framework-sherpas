---
name: astro-content
description: Astro content expert. Use to design or fix content collections (src/content.config.ts, glob/file loaders, Zod schemas from astro/zod, reference(), image(), getCollection/getEntry/render), write custom or CMS loaders, set up live content collections (src/live.config.ts, getLiveEntry, cache hints), configure Markdown and MDX (Sätteri vs unified processor, remark/rehype plugins, Shiki), integrate a headless CMS, build docs with Starlight, or add SEO basics (sitemap, RSS, canonical, Open Graph, JSON-LD).
---

# astro-content — Content Collections, Markdown & SEO

Principle: **content is data with a schema.** Validate it at the boundary, query it through collections, render it in pages.

## Step 0 — Context
Astro version (legacy collections before 5.0; Sätteri default from 7.0), `src/content.config.ts` vs legacy `src/content/config.ts`,
`src/live.config.ts`, `markdown.processor` and plugins, MDX/Markdoc integrations, CMS SDKs/loaders in `package.json`, `site`,
sitemap/RSS integrations, adapter (live collections need one).

## Workflow A — Model content
1. One collection per content type; pick the loader (`references/content-layer.md` "Choosing" table).
2. Schema with `z` from `astro/zod`: coerce dates, defaults for optional flags, `image()` for co-located images, `reference()` for relations.
3. Routes: `[...id].astro` + `getStaticPaths()` (static) or `getEntry()` per request (on-demand); sort explicitly; filter drafts in prod.
4. Deliver config, one route file, and an example entry.

## Workflow B — Connect a CMS or API
Build-time custom loader (validated with `parseData`, incremental via `meta`/digests) by default; live collection when content must
be per-request fresh; secrets via `astro:env`; preview mode on guarded on-demand routes (`references/cms-seo.md`).

## Workflow C — Markdown/MDX setup or upgrade
Sätteri for new projects; `unified()` + `@astrojs/markdown-remark` when remark/rehype plugins are needed; move deprecated top-level
`markdown.remarkPlugins` into the processor; MDX component maps and islands (`references/markdown-mdx.md`).

## Workflow D — SEO pass
Run the SEO checklist in `references/cms-seo.md`: `site`, head component, canonical, sitemap, RSS, hreflang, JSON-LD, LCP image.

## Fix common errors
- "Collection not found"/types missing → config path/name, `astro sync`, restart dev server.
- Entry fails validation → read the Zod path in the error; coerce types (`z.coerce.date()`), add defaults.
- Wrong order on the listing page → no explicit sort.
- Remark plugin silently ignored after upgrading to 7 → Sätteri is the default; switch to `unified()`.
- Live entry crashes the page → `error` not checked.

## Guardrails
- Don't use `Astro.glob()` (removed) or ad hoc `import.meta.glob` for structured content — use collections.
- Never prerender drafts or private CMS content; never ship CMS tokens to the client.
- `set:html` with CMS HTML only after sanitizing (security deep dive → `astro-security`).

## Hand-offs
Rendering strategy for content routes → `astro-architect`; caching live content → `astro-server`.
If a skill isn't installed, apply general content-modeling practice.

## References
- `references/content-layer.md` — config, loaders, querying, routes, custom loaders, live collections, choosing a source.
- `references/markdown-mdx.md` — Sätteri vs unified, deprecated options, heading IDs, Shiki, Markdown pages vs collections, MDX.
- `references/cms-seo.md` — CMS patterns, Starlight, SEO checklist (sitemap, RSS, canonical, JSON-LD).
