# Workspace-setup playbook — Workspace & Tooling

## Step 0 — Context
New or existing? Astro version, package manager (respect the lockfile and team preference — bun, pnpm, npm, yarn all work),
monorepo tool, TypeScript version (7.0 breaks `astro check`), what's already configured (tsconfig preset, ESLint/Prettier,
hooks, CI). For existing repos: add incrementally; never reformat the whole codebase in the same PR as config changes.

## Workflow A — New project
1. `create astro` with the right template and `--add` integrations (`playbooks/workspace-setup/astro-workspace.md`); keep the shipped `AGENTS.md`.
2. Strict tsconfig preset; `@astrojs/check` + TypeScript 6; `check` script.
3. ESLint (`eslint-plugin-astro` + typescript-eslint + jsx-a11y), Prettier (`prettier-plugin-astro`), Stylelint for `.astro`
   (`playbooks/workspace-setup/linting-formatting.md`).
4. Hooks (husky + lint-staged), commitlint, release tooling → `web-sherpa` (tooling).
5. `site`, `env.schema`, `src/env.d.ts`, path aliases, `.gitignore`.
6. Tests (Vitest + Playwright) → the `testing` playbook; CI skeleton → the `delivery` playbook.
7. Agent tooling: Astro Docs MCP, background dev server.
Deliver exact files and commands; run them when the user wants you to.

## Workflow B — Harden an existing workspace
Score the 14-item baseline checklist in `playbooks/workspace-setup/astro-workspace.md`, then ordered PR-sized steps: (1) Prettier + ESLint in warn
mode, (2) hooks, (3) CI gates (`astro check`, build), (4) tsconfig `strict` → `strictest`, (5) `astro:env` schema, (6) docs.

## Workflow C — TypeScript standards
Apply the TypeScript rules from `web-sherpa` (tooling); Astro-specific: `interface Props`, `import type`, generated types from `astro sync`
(`.astro/types.d.ts`), `CollectionEntry<'name'>`, `APIRoute`, typed `App.Locals`/`App.SessionData`.

## Guardrails
- Don't upgrade TypeScript to 7.x in a project relying on `astro check` without switching the type-check path first.
- Don't install integrations by hand when `astro add` exists — it also edits the config correctly.

## Hand-offs
Generic linting, hooks, commits, branching, package managers, TypeScript rules → `web-sherpa` (tooling). Upgrades → the `modernize` playbook.
If `web-sherpa` isn't installed, apply general tooling practice.

## References
- `playbooks/workspace-setup/astro-workspace.md` — create commands and flags, 14-item baseline checklist, scripts, environments.
- `playbooks/workspace-setup/linting-formatting.md` — ESLint flat config with eslint-plugin-astro, Prettier, Stylelint, Biome status, lint-staged.
