# Astro Upgrade Playbook

Upgrade **one major at a time** (4 → 5 → 6 → 7), each on its own branch/PR, with a green build and E2E in between.
Official guides: docs.astro.build/en/guides/upgrade-to/v<N>/ — they win over this file.

## Every major
1. Baseline: `astro build` green on the current version; note `astro info`, page count/URL list (sitemap or `find dist -name '*.html'`),
   `--timings` (7.4+), and save the built HTML of key pages for diffing.
2. Node: switch to the new minimum first (6.0: 22.12+; current 7.x: 22.23.4+); update `.nvmrc`, CI images, Dockerfiles, host settings.
3. **Grep before you build**: run the red-flag probes (`references/red-flag-probes.md`) for everything removed in the target major. The build
   stops at the *first* removed API, so fixing from build errors alone takes many slow rounds.
4. Bump. `npx @astrojs/upgrade` (or `pnpm dlx` / `yarn dlx`) upgrades Astro and official integrations together **to the latest
   release** — in our dry run `@astrojs/upgrade 6` went straight to 7.x and rewrote ranges to exact pins. For one-major hops, bump
   explicitly: `astro@^6` plus integration versions whose `peerDependencies.astro` matches (`npm view @astrojs/mdx@<v> peerDependencies`);
   restore `^` ranges if the team uses them.
5. Graduated `experimental.*` flags right after the bump — an unknown flag is a hard config error ("Invalid or outdated experimental
   feature") that doesn't name the flag; move their config to the top level.
6. Work through the version section below; then `astro sync`, `astro check` (TypeScript 6), `astro build`, E2E, and diff the saved HTML
   of key pages (whitespace and markup changes are silent).
7. Update the project's AGENTS.md/README notes and the ADR log.

## 4 → 5
| Change | Before → after |
|---|---|
| Content Layer | `src/content/config.ts` → `src/content.config.ts`; add `loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' })`; drop `type` |
| Entry API | `post.slug` → `post.id`; `await post.render()` → `await render(post)` (`import { render } from 'astro:content'`) |
| Temporary escape hatch | `legacy: { collections: true }` (removed in 6.0 — don't stop here) |
| `output: 'hybrid'` | delete; default `static` + `export const prerender = false` per route (adapter still needed) |
| View transitions | `<ViewTransitions />` → `<ClientRouter />` |
| `Astro.glob()` (deprecated) | `Object.values(import.meta.glob('./posts/*.md', { eager: true }))` or a collection |
| CSRF | `security.checkOrigin` now on by default — fix cross-origin form posts, don't disable it |
| Scripts | conditional/attribute-bearing `<script>`s are no longer implicitly inlined — add `is:inline` where intended |
| Other | `compiledContent()` async; `paginate()` URLs include `base`; params no longer auto-decoded; Squoosh removed (Sharp default); `@astrojs/lit` removed; `@astrojs/mdx` ≥ 4; tsconfig `include: [".astro/types.d.ts", "**/*"]` |

## 5 → 6
| Change | Before → after |
|---|---|
| Node | 18/20 dropped → 22.12+ |
| Legacy collections removed | finish the Content Layer migration (`legacy.collectionsBackwardsCompat: true` exists only as a short-lived helper) |
| Zod 4 | `import { z } from 'astro/zod'` (not `astro:content`/`astro:schema`); `z.string().email()` → `z.email()`; `{ message }` → `{ error }`; `.default()` must match the output type (`.prefault()` for old behavior); community codemod `zod-v3-to-v4` |
| `Astro.glob()` removed | prefer a collection query; `Object.values(import.meta.glob('./x/*.md', { eager: true }))` is the documented alternative — in our dry run it failed to render on 6.4.8 (`ReferenceError`) but worked on 7.4.10, so check the page actually renders |
| `<ViewTransitions />` removed | `<ClientRouter />` |
| `import.meta.env` | always inlined, never coerced: `import.meta.env.ENABLED === 'true'`; secrets via `astro:env` / `process.env` server-side |
| i18n | `redirectToDefaultLocale` default changed — set `prefixDefaultLocale`/`redirectToDefaultLocale` explicitly |
| Routing | `getStaticPaths()` params must be strings; endpoints with file extensions reject trailing slashes; `Astro.site` in `getStaticPaths` → `import.meta.env.SITE` |
| Rendering | `<script>`/`<style>` render in source order; Markdown heading IDs keep trailing hyphens (update deep links) |
| Images | `getImage()` throws on the client; default service crops by default and never upscales; SVG rasterization changed |
| Config | CommonJS config files (`.cjs`/`.cts`) removed → `.mjs`/`.ts` |
| Ecosystem | Vite 7 (Vitest ≥ 3.2), Shiki 4, adapters to new majors; Cloudflare adapter v13+: Workers only, `cloudflare:workers` instead of `Astro.locals.runtime`, workerd in dev |
| Graduated | `csp`, `fonts`, `liveContentCollections` and others leave `experimental` |

## 6 → 7
| Change | Before → after |
|---|---|
| Rust compiler only | errors read "Expected corresponding JSX closing tag for 'p'" and point where the compiler gave up (often the parent's closing tag) — scan upward from that line; close every non-void tag; fix invalid nesting (`<div>` inside `<p>` is passed through, not corrected); cosmetic CSS output changes (`rebeccapurple` → `#639`) |
| `compressHTML: 'jsx'` default | silent (no warning): elements separated by a line break lose the space (`hello world` → `helloworld`) → add `{" "}`, or set `compressHTML: true` to keep old behavior |
| Vite 8 / Rolldown | mostly integrations/plugins using Vite internals; check custom Vite plugins and `vite.build.rollupOptions` |
| Graduated flags removed | `rustCompiler`, `queuedRendering`, `advancedRouting` (now default), `logger` → top-level `logger`, `cache`/`routeRules` → top-level |
| `src/fetch.ts` reserved | rename an existing file or set `fetchFile: './src/router.ts'` / `fetchFile: null` |
| Markdown | Sätteri default; remark/rehype plugins need `@astrojs/markdown-remark` + `markdown: { processor: unified({ remarkPlugins }) }` (legacy keys still work with the package installed, removal planned for 8.0) |
| `@astrojs/db` removed | `node:sqlite`, Drizzle, Turso/Neon/PlanetScale |
| `astro:transitions` internals removed | `TRANSITION_*` constants and `isTransition…Event()` → event strings (`'astro:after-swap'`, `event.type === 'astro:before-preparation'`) |
| Container API | `getContainerRenderer` from `@astrojs/<framework>/container-renderer` |
| Toolchain | keep TypeScript 6 for `astro check`; ESLint plugin 3.x needs ESLint 10 |

## Dry-run notes (5.18 blog → 6.4.8 → 7.4.10, November 2026)
- Deprecations that never warn, even on 7: `z` from `astro:content`, Zod 3 string formats (`z.string().email()`) — find them by grep.
- `markdown.remarkPlugins` warns on 6.4 and becomes an install-or-fail message on 7 (needs `@astrojs/markdown-remark`).
- `security.csp` + Shiki logs a CSP incompatibility warning on every build (use Prism or accept attribute-level `'unsafe-inline'`).

## Verify (all majors)
Build green · `astro check` clean · page count and URLs unchanged (diff `dist/` file lists or the sitemap) · visual diff on key
templates (whitespace!) · islands still hydrate · forms/actions work · redirects and i18n routes · RSS/sitemap valid ·
Lighthouse not regressed.
