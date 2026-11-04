---
name: angular-workspace-setup
description: Set up or harden an Angular workspace and developer tooling. Use when creating a new Angular project or library, configuring strict tsconfig and strictTemplates, ESLint flat config with angular-eslint/typescript-eslint/rxjs plugins, Prettier, Stylelint, husky + lint-staged + commitlint (Conventional Commits), changelog/release tooling, package manager and lockfile policy, path aliases, environments vs runtime config, dev-server proxy, build budgets, schematics defaults, source maps and bundle analysis, project documentation (README, CONTRIBUTING, Compodoc, Storybook), or TypeScript coding standards.
---

# angular-workspace-setup — Workspace & Tooling

## Step 0 — Context
New or existing? Angular/CLI version, package manager (respect the existing lockfile and any team/user preference; check that
the Angular CLI version supports it), monorepo tool (Nx?), what's already configured.
For existing repos: add incrementally, never reformat the whole codebase in the same PR as config changes.

## Workflow A — New project baseline
1. `npx @angular/cli@latest new <name> --style=scss --routing --ssr=<y/n>` (or Nx generator), standalone defaults.
2. Strictness: `strict` + extra TS flags, `strictTemplates`, `strictInjectionParameters`, `strictInputAccessModifiers`, extended diagnostics as errors.
3. Path aliases (`@app/*`, `@shared/*`, `@env/*` or feature aliases).
4. `angular.json` schematics defaults (`style: scss`, skipTests false; `changeDetection: OnPush` only on ≤v21), budgets.
5. Quality tooling: ESLint flat config + angular-eslint (TS + template + a11y) + rxjs plugin, Prettier, Stylelint, editor settings.
6. Git: husky + lint-staged (pre-commit), commitlint (commit-msg), Conventional Commits, release tool (release-please/semantic-release).
7. Test runner (Vitest default on recent versions) + Playwright; scripts table (`lint`, `test`, `test:int`, `e2e`, `build`, `analyze`).
8. Config: runtime `config.json` + `provideAppInitializer` if artifacts are promoted across environments; dev `proxy.conf.json`.
9. Docs: README (setup, scripts), CONTRIBUTING (branching, commits, review, testing), `docs/adr/`, optional Storybook/Compodoc.
10. CI skeleton (hand detailed pipeline to angular-delivery).
Deliver exact files/commands; run them when the user wants you to.

## Workflow B — Harden an existing workspace
Audit current config vs baseline, then propose ordered PR-sized steps: (1) formatter + lint in warn mode, (2) hooks, (3) CI gates,
(4) strictness flags wave by wave (`noImplicitAny` → `strictNullChecks` → … → `strictTemplates`, default on v22+), (5) budgets, (6) docs.

## Workflow C — TypeScript standards
Apply/explain rules from `references/typescript-practices.md` (`unknown` at boundaries, no `const enum`, exhaustive switches,
`satisfies`, small functions, no flag params, runtime validation with Zod/Valibot). Mark team choices as such — the
Google TypeScript style guide (which Angular's style guide defers to) is the tie-breaker.

## References
- `references/angular-workspace.md` — build/builders, environments vs runtime config, proxy, strict templates, source maps & analysis, schematics, debugging, docs, AI-assisted dev.
- `references/tooling-quality.md` — linters per file type, ESLint flat config, Prettier, hooks + CI, SonarQube, Conventional Commits, branching, package managers, dependency management.
- `references/typescript-practices.md` — compiler flags, typing rules, clean-code heuristics, CI gates.
