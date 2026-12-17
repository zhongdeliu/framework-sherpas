# Astro Workspace Setup

Generic tooling (ESLint base, Prettier, hooks, commitlint, branching, package managers, dependency policy, TypeScript rules)
lives in `web-sherpa` (tooling). This file covers Astro.

## Create
| Package manager | Command |
|---|---|
| npm | `npm create astro@latest -- --template <name> --add react --add mdx` (note the `--` before flags) |
| pnpm | `pnpm create astro@latest --template <name>` |
| yarn | `yarn create astro --template <name>` |
| bun | `bun create astro` |
- `--template` takes an official example (`minimal`, `blog`, `portfolio`, `starlight` via `--template starlight`…) or
  `<user>/<repo>[/subdir][#ref]`; `--add` runs `astro add` for integrations. Non-interactive runs also accept `--yes`,
  `--no-install`, `--no-git`, `--skip-houston` (full list in the create-astro README).
- Prerequisite: Node from Astro's supported range (22.23.4+ for current 7.x; odd majors unsupported).
- Official templates ship an `AGENTS.md` (background dev server, docs links) — keep and extend it with project rules.

## Baseline checklist (fresh or existing project)
| # | Item | How |
|---|---|---|
| 1 | Node pinned | `.nvmrc` / `engines` / `packageManager`; one lockfile |
| 2 | Strict TypeScript | `tsconfig.json` `extends: "astro/tsconfigs/strict"` (or `strictest`), `include: [".astro/types.d.ts", "**/*"]`, `exclude: ["dist"]`; `import type` (`verbatimModuleSyntax` is on in the presets) |
| 3 | Type check | `@astrojs/check` + **TypeScript 6** (Nov 2026: `astro check` refuses TS 7.0); scripts `"check": "astro check"`, `"build": "astro check && astro build"` or check as its own CI step. TS 7.1+: experimental `@astrojs/ts-content-mapper` (`contentMappers` in tsconfig, `tsc --noEmit --runExternalCode`). Svelte/Vue files: `svelte-check` / `vue-tsc` |
| 4 | Lint | ESLint with `eslint-plugin-astro` (see linting file) |
| 5 | Format | Prettier + `prettier-plugin-astro` (+ `prettier-plugin-tailwindcss` last) |
| 6 | Styles lint | Stylelint with `stylelint-config-html` (postcss-html) for `<style>` in `.astro` |
| 7 | Hooks + CI | lint-staged on `*.{astro,ts,tsx,js,css,md,mdx}`; CI re-runs lint, check, test, build (`web-sherpa` (tooling)) |
| 8 | Config | `site` set; `env.schema` with `envField` for every variable; `src/env.d.ts` for `App.Locals`/`App.SessionData` |
| 9 | Aliases | `compilerOptions.paths` (`"@components/*": ["./src/components/*"]`) instead of deep relative imports |
| 10 | Integrations via CLI | `npx astro add <name>` (configures and installs) — review the diff |
| 11 | `.gitignore` | `dist/`, `.astro/`, `node_modules/`, `.env`, adapter output (`.vercel/`, `.netlify/`, `.wrangler/`) |
| 12 | Editor | VS Code `astro-build.astro-vscode` (also Open VSX), ESLint extension with `astro` in `eslint.validate`; WebStorm/Zed have Astro support |
| 13 | Agent tooling | Astro Docs MCP: `claude mcp add --transport http astro-docs https://mcp.docs.astro.build/mcp`; background dev server (`astro dev --background`, `status`/`logs`/`stop`) |
| 14 | Docs | README (setup, scripts, content authoring), CONTRIBUTING, `docs/adr/` |

## Scripts
```json
{
  "dev": "astro dev",
  "build": "astro build",
  "preview": "astro preview",
  "check": "astro check",
  "lint": "eslint .",
  "format": "prettier . --write",
  "test": "vitest run",
  "test:e2e": "playwright test"
}
```

## Environments
- `.env`, `.env.<mode>` loaded by Vite for the app (not inside `astro.config` — use `process.env` or Vite `loadEnv` there).
- Prefer `astro:env` schemas over raw `import.meta.env` (typed, validated, secrets kept server-side); `import.meta.env` is inlined at
  build and not coerced (6.0+): compare strings explicitly.
