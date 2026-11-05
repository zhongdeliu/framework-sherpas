# Content Layer (build-time and live collections)

## Build-time collections — `src/content.config.ts`
```ts
import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    pubDate: z.coerce.date(),
    draft: z.boolean().default(false),
    cover: image().optional(),
    author: reference('authors'),
    related: z.array(reference('blog')).default([]),
  }),
});
const authors = defineCollection({ loader: file('src/content/authors.json'), schema: z.object({ name: z.string() }) });
export const collections = { blog, authors };
```
- `loader` is required; `schema` is optional but recommended (a collection schema overrides a loader's own schema).
- `glob()`: `pattern`, `base`, `generateId`, `retainBody` (5.17), `deferRender` (7.1: render on demand instead of during sync).
  IDs are slugified from file paths (lowercased); a `slug` frontmatter field overrides; `generateId` keeps custom casing.
- `file()`: one JSON/YAML/TOML file holding an array (with `id`) or an object keyed by id; `parser` for other formats/nesting.
- Zod 4 from `astro/zod`; invalid entries fail the build; types are generated from schemas (`astro sync`, or `s + enter` in dev).

## Querying
| API (from `astro:content`) | Returns |
|---|---|
| `getCollection('blog', ({ data }) => …)` | array of entries (unsorted — **always sort explicitly**) |
| `getEntry('blog', id)` / `getEntry(ref)` | one entry or `undefined` |
| `getEntries(refs)` | resolved references |
| `render(entry)` | `{ Content, headings, remarkPluginFrontmatter }` |
Entries have `id`, `data`, `body` (raw), `filePath`. IDs include subfolders — filter with `id.startsWith('en/')`.
Drafts only in prod: `getCollection('blog', ({ data }) => import.meta.env.PROD ? !data.draft : true)`.

## Routes
Content lives outside `src/pages`; create the route yourself: `src/pages/blog/[...id].astro` with `getStaticPaths()` mapping
`getCollection()` to `{ params: { id }, props: { entry } }` (static), or `getEntry()` per request + redirect/404 when missing
(on-demand). Experimental `incrementalBuild` can reuse unchanged pages via `cacheKey: entry.digest`.

## Custom loaders
- Inline function loader: `loader: async () => fetchItems()` returning `[{ id, … }]` — store is cleared and reloaded every build.
- Object loader (`satisfies Loader` from `astro/loaders`): `{ name, load(context), schema? }`. `context` gives `store` (get/set/
  delete/clear/has/entries), `meta` (persisted between builds — e.g. `lastModified` for incremental sync), `logger`,
  `parseData({ id, data })` (validate before `store.set`), `generateDigest(data)`, `renderMarkdown(md)`, `watcher` (dev only).
- `store.set()` returns `false` when the digest is unchanged — use digests for cheap incremental syncs.
- Remote Markdown: call `renderMarkdown()` inside the loader (Astro's pipeline can't process remote Markdown otherwise).

## Live collections — `src/live.config.ts` (stable since 6.0)
- `defineLiveCollection({ loader, schema? })`; loader implements `loadCollection({ filter })` and `loadEntry({ filter })`
  (`LiveLoader` from `astro/loaders`); no built-in live loaders.
- Query with `getLiveCollection()` → `{ entries, error }` and `getLiveEntry()` → `{ entry, error }`; **check `error` first**
  (`LiveEntryNotFoundError`, `LiveCollectionValidationError`, …).
- On-demand routes only (adapter). Limits: no MDX, no image optimization, fetched per request unless cached.
- Loaders can return `cacheHint` (`tags`, `lastModified`); pass the entry to `Astro.cache.set(entry)` with a cache provider (7.0),
  invalidate by tag when content changes.

## Choosing
| Need | Use |
|---|---|
| Markdown/MDX/JSON in the repo | build-time `glob()` / `file()` |
| CMS/API content, rebuild on publish acceptable | build-time custom loader + publish webhook → rebuild |
| Content must be fresh per request | live collection (+ route cache) or a server island |
| Large stores (> 10–20 MB data store) | experimental `collectionStorage: 'chunked'` |
Editor support: JSON schemas per collection are generated in `.astro/collections/` for JSON/YAML files.
