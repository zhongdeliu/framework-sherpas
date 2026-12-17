# Workspace-setup playbook — Workspace & Tooling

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
10. CI skeleton (hand detailed pipeline to delivery playbook).
Deliver exact files/commands; run them when the user wants you to.

## Workflow B — Harden an existing workspace
Audit current config vs baseline, then propose ordered PR-sized steps: (1) formatter + lint in warn mode, (2) hooks, (3) CI gates,
(4) strictness flags wave by wave (`noImplicitAny` → `strictNullChecks` → … → `strictTemplates`, default on v22+), (5) budgets, (6) docs.

## Workflow C — TypeScript standards
Apply/explain the TypeScript rules from `web-sherpa` (tooling) (`unknown` at boundaries, no `const enum`, exhaustive switches,
`satisfies`, small functions, no flag params, runtime validation with Zod/Valibot). Mark team choices as such — the
Google TypeScript style guide (which Angular's style guide defers to) is the tie-breaker.

## Hand-offs
Generic linting/Prettier/Stylelint, hooks, Conventional Commits, branching, package managers, dependency management and
TypeScript rules → `web-sherpa` (tooling). If `web-sherpa` isn't installed, apply general tooling practice.

## References
- `playbooks/workspace-setup/angular-workspace.md` — build/builders, environments vs runtime config, proxy, strict templates, source maps & analysis, schematics, debugging, docs, AI-assisted dev, angular-eslint config and Angular strictness.
