# Build Performance (large static sites)

## Measure first
- `astro build --timings` (7.4+): breakdown of build phases, Vite plugins, Markdown + syntax highlighting, page rendering, image
  optimization and integration hooks. Run it before and after each change.
- Typical hotspots: image variants (responsive layouts × formats), Shiki on code-heavy docs, remote data fetched per page in
  `getStaticPaths`/frontmatter, slow integrations, huge content stores.

## Levers (stable)
| Hotspot | Lever |
|---|---|
| Remote data per page | fetch once in a content loader (cached in the data store, `meta` + digests for incremental sync) instead of per-page `fetch` |
| Images | fewer variants (`widths`, `formats`), cache `node_modules/.astro` (image + content cache, `cacheDir`) between CI runs |
| Markdown | Sätteri (7.0 default) is faster than unified; drop unused remark/rehype plugins |
| Collections | `glob({ deferRender: true })` (7.1) renders entries on demand instead of during sync |
| Many pages that rarely change | move cold pages to on-demand + route cache only if the hosting model allows it |
| Concurrency | `build.concurrency` (default 1) — the docs advise keeping 1 in most cases; prefer the experimental parallel prerender below |

## Experimental levers (label them; flags can change in minors)
- `experimental.incrementalBuild: true` (7.2): pages are reused when their module graph and the `cacheKey` returned from
  `getStaticPaths()` (e.g. `entry.digest`) are unchanged; paths without `cacheKey` always render. Cache lives in `cacheDir` —
  persist it in CI.
- `experimental.parallelPrerender: true | { workers: n }` (7.4): worker threads (default CPU cores − 1); no effect when the adapter
  prerenders itself (Cloudflare).
- `experimental.collectionStorage: 'chunked'` (7.1): split very large data stores.

## CI hygiene
Cache `node_modules/.astro` keyed on lockfile + content hash; build once and reuse `dist/` for E2E and deploy; record
`--timings` output as a build artifact to spot regressions.
