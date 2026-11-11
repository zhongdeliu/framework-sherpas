# Astro Feature / Version Matrix (approximate)

Use to tailor advice to the installed version (`astro` in package.json / lockfile, or `node_modules/astro/package.json`).
Astro ships a minor roughly every 4–6 weeks and two majors landed in 2026, so confirm details against docs.astro.build
(or the Astro Docs MCP server) when they matter. Experimental flags can change in minor and patch releases.
Last checked against astro.build release posts, docs.astro.build and a fresh 7.4.10 project: November 2026.

| Version | Notable capabilities (exp = experimental flag) |
|---|---|
| 4.x | Actions (4.15), rewrites (4.13), i18n routing, `<ViewTransitions />`. Unsupported. |
| 5.0 | Content Layer (`src/content.config.ts`, `glob()`/`file()` loaders), server islands (`server:defer`), `astro:env`, `output: 'hybrid'` merged into `static`, `<ViewTransitions />` renamed `<ClientRouter />`, Vite 6. exp: responsive images, SVG components |
| 5.1–5.6 | exp sessions (5.1); Tailwind 4 via Vite plugin, external redirects (5.2); prefetch `eagerness` behind exp `clientPrerender` (5.6) |
| 5.7 | Sessions stable, SVG components stable, `astro:config` stable. exp: Fonts API |
| 5.9–5.10 | exp CSP, `renderMarkdown` in loaders (5.9); responsive images stable (`image.layout`, `image.responsiveStyles`), exp live content collections (5.10) |
| 5.13–5.17 | exp `staticImportMetaEnv`, exp `chromeDevtoolsWorkspace` (5.13); exp SVGO (5.16); `glob({ retainBody })`, image `background` (5.17) |
| 6.0 | Node 22 required; dev server on Vite 7 Environment API (Cloudflare dev runs `workerd`); Zod 4 via `astro/zod`; Shiki 4; Fonts API, CSP (`security.csp`) and live collections stable. Removed: legacy collections, `Astro.glob()`, `<ViewTransitions />`, CommonJS config. exp: Rust compiler, queued rendering, route caching |
| 6.1–6.4 | exp `svgOptimizer`, exp JSON logger, `compressHTML: 'jsx'` option (6.2); exp advanced routing (`astro/fetch`, `astro/hono`), SVG rasterization off by default (6.3); `markdown.processor` + opt-in Sätteri, legacy `markdown.*` plugin options deprecated (6.4) |
| 7.0 | Rust `.astro` compiler is the only compiler (unclosed tags error, no HTML auto-correction); Vite 8 + Rolldown; Sätteri is the default Markdown processor; queued rendering default; `compressHTML` default `'jsx'`; advanced routing on by default (`src/fetch.ts` reserved, `fetchFile`); route caching stable (`cache`, `routeRules`, `Astro.cache`); logger stable; background `astro dev` for agents. Removed: `@astrojs/db`, `astro:transitions` internals. exp: CDN cache providers (Netlify, Vercel, Cloudflare) |
| 7.1 | CSP `*-elem`/`*-attr` directives; `glob({ deferRender })`; `paginate({ format })`; `astro dev --ignore-lock`. exp: `collectionStorage` |
| 7.2 | `session: false`; `astro preview --background`. exp: `incrementalBuild` (`cacheKey` from `getStaticPaths()`) |
| 7.3 | Logger passed to image services and cache providers; Cloudflare `finalize()`/`cf` helpers |
| 7.4 | `astro build --timings`; separate build/runtime image services; `notFound()` from `astro/fetch` and `astro/hono`; font providers' `getFontProperties()`; Node floor raised (7.4.0 post: 22.22; current 7.4.x engines/install docs: ≥ 22.23.4). exp: `parallelPrerender`, `redirectPage` |

Still experimental in 7.x: `incrementalBuild`, `parallelPrerender`, `redirectPage`, `collectionStorage`, `svgOptimizer`,
`clientPrerender`, `contentIntellisense`, `chromeDevtoolsWorkspace`, CDN cache providers. Never present them as stable.

## Outdated idioms (what older tutorials and model memory still suggest)
| Outdated | Current |
|---|---|
| `Astro.glob()` | content collections, or `import.meta.glob()` (removed in 6.0) |
| `<ViewTransitions />` | `<ClientRouter />` from `astro:transitions` (renamed 5.0, removed 6.0) |
| `output: 'hybrid'` | default `static` + `export const prerender = false` per route (5.0) |
| `src/content/config.ts`, `type: 'content' \| 'data'`, `entry.slug`, `entry.render()` | `src/content.config.ts` with loaders, `entry.id`, `render(entry)` from `astro:content` |
| `z` from `astro:content` / `astro:schema` | `z` from `astro/zod` (Zod 4, 6.0) |
| `@astrojs/tailwind` integration | Tailwind 4 via `@tailwindcss/vite` (`astro add tailwind`) |
| `@astrojs/db` | removed in 7.0 → `node:sqlite`, Drizzle or another DB library |
| `markdown.remarkPlugins` / `rehypePlugins` | `markdown.processor: unified({ remarkPlugins })` with `@astrojs/markdown-remark`, or Sätteri plugins |
| `TRANSITION_*` constants from `astro:transitions/client` | lifecycle event strings (`astro:before-swap`, `astro:after-swap`, …) |
| `Astro.locals.runtime` on Cloudflare | `cloudflare:workers` imports (6.0) |
| `@astrojs/prefetch` | built-in `prefetch` config + `data-astro-prefetch` |
| graduated `experimental.*` keys (`rustCompiler`, `queuedRendering`, `advancedRouting`, `cache`, `routeRules`, `logger`, `csp`, `fonts`, `liveContentCollections`, `sessions`) | remove the flag; use the top-level config where one exists |

## Toolchain notes (observed November 2026)
- `astro check` (`@astrojs/check` 0.9.x) refuses TypeScript 7.0 and announces its own deprecation — keep TypeScript 6 for it.
  Experimental TS 7.1+ path: `@astrojs/ts-content-mapper` (`contentMappers` in tsconfig, `tsc --noEmit --runExternalCode`).
- `eslint-plugin-astro` 3.x needs ESLint 10 (flat config, ESM-only).
- Official templates ship an `AGENTS.md`.

## Support policy
- The current major is supported; the Core team backports **security fixes only** to one previous major. On 7.x that means 6.x
  gets security fixes and 5.x and older are unsupported.
- Astro supports Node's Active and Maintenance LTS lines (even majors only); 7.x patch releases raised the 22.x floor —
  check `engines` in `node_modules/astro/package.json`.
- Upgrade with `npx @astrojs/upgrade` (also `pnpm dlx` / `yarn dlx`), one major at a time, following docs.astro.build/en/guides/upgrade-to/v<N>/.
