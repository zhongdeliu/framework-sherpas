# Astro Style Guide (condensed, version-aware)

Default rule: **consistency within the file/feature beats any individual rule.** If the project has its own established
convention, follow it and only flag inconsistency. Formatting belongs to Prettier (`prettier-plugin-astro`), not to reviews.

## Naming & files
| Item | Convention |
|---|---|
| `.astro` components | PascalCase file names (`ProductCard.astro`); one component per file |
| Pages | kebab-case route files (`about-us.astro`), dynamic segments `[slug].astro` / `[...path].astro` |
| Non-route helpers inside `src/pages` | `_`-prefixed (`_components/`, `_utils.ts`) so they're excluded from routing |
| Layouts | `src/layouts/<Name>Layout.astro` (or the project's convention) |
| Framework islands | match the framework's convention (`.tsx` PascalCase, `.svelte` PascalCase, `.vue` PascalCase) |
| Collections | plural, lowercase keys (`blog`, `authors`); entry folders match keys |
| Actions | grouped by domain (`server.cart.add`), verb-named handlers |
| Env vars | `UPPER_SNAKE_CASE`; `PUBLIC_` prefix only for values safe in the browser |

## Component file anatomy
```astro
---
// 1. imports (framework/library, then local), 2. types, 3. props, 4. data/derived values
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
interface Props { post: CollectionEntry<'blog'>; featured?: boolean }
const { post, featured = false } = Astro.props;
const date = post.data.pubDate.toLocaleDateString('en');
---
<article class:list={['card', { 'card--featured': featured }]}>…</article>

<style>
  .card { … }            /* scoped by default */
</style>

<script>
  // processed: TypeScript, bundled, deduplicated
</script>
```
- Frontmatter: imports → types → `Astro.props` destructuring with defaults → derived values. No side effects beyond data loading.
- Template: markup only; computed values from the frontmatter; `class:list` for conditional classes.
- `<style>` scoped by default; `is:global` only in layouts/resets. `<script>` without attributes unless there's a reason.
- Types: `interface Props`; `CollectionEntry<'name'>`, `APIRoute`, `MiddlewareHandler`/`defineMiddleware`, `ActionError` from
  `astro:actions`; `import type` for types (`verbatimModuleSyntax` is on in Astro's tsconfig presets).

## Pages & routes
- Pages compose layouts + components and load data; no large markup blocks — extract components.
- `getStaticPaths()` returns `params` as strings and passes the entry via `props` (no second lookup).
- On-demand pages: set status/headers/redirects at the top of the frontmatter; return `Astro.redirect()` / `Response` early.
- One SEO head component used by every layout.

## Islands
- Directive written where the island is used, with the cheapest fitting directive; a comment when `client:load` is required.
- Island folders per framework or feature; islands don't fetch data the page could pass as props (unless they must refresh).

## Server code
- `src/actions/index.ts` re-exports grouped actions; each action: `input` schema → authz → work → typed result.
- Middleware composed with `sequence()` in a fixed, documented order (auth before anything that reads `locals.user`).
- `lib/` holds API clients and data access; no `fetch` boilerplate repeated across pages.
