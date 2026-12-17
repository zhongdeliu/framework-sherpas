# Astro Project Structure

## Reserved and convention files
| Path | Role | Notes |
|---|---|---|
| `src/pages/` | file-based routes (`.astro`, `.md`, `.mdx`, `.ts/.js` endpoints) | the only required folder; `_`-prefixed files/folders are excluded from routing |
| `src/content.config.ts` | build-time content collections | legacy `src/content/config.ts` is pre-5.0 style |
| `src/live.config.ts` | live content collections (6.0+) | on-demand routes only |
| `src/middleware.ts` (or `src/middleware/index.ts`) | named `onRequest` export | not a default export |
| `src/actions/index.ts` | `export const server = { … }` actions | public POST endpoints under `/_actions/` |
| `src/fetch.ts` | request entrypoint for advanced routing (7.0+, reserved name) | rename via `fetchFile`, disable with `fetchFile: null` |
| `src/env.d.ts` | `App.Locals`, `App.SessionData` typing | |
| `public/` | copied as-is, never processed | CSS/JS here isn't bundled; images here aren't optimized |
| `astro.config.mjs\|ts` | config | `.env` isn't loaded here — use `process.env` or Vite's `loadEnv` |
Reserved URL prefixes: `/_astro/`, `/_server-islands/`, `/_actions/` (and `/_image` for on-demand image transforms).

## Recommended layout
```
src/
  pages/            # routes only: thin, compose layouts + components, fetch data
  layouts/          # page shells (<html>, <head>, <slot />), SEO head, ClientRouter
  components/
    ui/             # presentational .astro components (no data fetching)
    islands/        # framework components meant to hydrate (one framework where possible)
    features/<x>/   # feature-specific components
  content.config.ts # collections
  content/          # Markdown/MDX/data files (any folder works; glob() points at it)
  lib/              # data access, API clients, helpers (pure TS, no .astro)
  actions/  middleware.ts  env.d.ts
public/             # favicons, robots.txt, files that must keep their URL
```
Rules: pages stay thin; data access in `lib/` (or collections); framework components never import `.astro` components (pass
Astro output through slots); one UI framework unless there's a migration reason (each framework adds its runtime).

## Components & layouts
- Type props with `interface Props` in the frontmatter and destructure `Astro.props`.
- Layouts own `<html>`/`<head>`; `<html>` must wrap everything in a layout that includes the shell.
- Markdown pages in `src/pages` use a `layout` frontmatter key (ignored by content collections — render entries via a page).
- MDX layouts must add `<meta charset="utf-8">` themselves.
- Route-level data: fetch in the page frontmatter (runs at build for prerendered pages, per request on-demand).

## Monorepo
Astro sites live fine in Nx/Turborepo/pnpm workspaces; share UI as a package of `.astro` components and/or framework components.
Workspace model trade-offs → `web-sherpa` (architecture).
