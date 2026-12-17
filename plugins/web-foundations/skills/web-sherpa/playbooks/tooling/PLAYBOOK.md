# Tooling playbook — Tooling & TypeScript Foundations

## Step 0 — Context
New or existing repo? Package manager (respect the existing lockfile and team preference), monorepo tool, what's configured already.
For existing repos: add incrementally, never reformat the whole codebase in the same PR as config changes. Framework lint plugins and
compiler flags come from the framework sherpa (`angular-sherpa`, `astro-sherpa`).

## Workflow A — Baseline
1. TS `strict` + extra flags; path aliases instead of deep relative imports.
2. ESLint flat config (typescript-eslint type-checked + stylistic + framework plugin), Prettier, Stylelint, editor settings.
3. Git: husky + lint-staged (pre-commit), commitlint (commit-msg), Conventional Commits, release tool (release-please/semantic-release).
4. Scripts table (`lint`, `typecheck`, `test`, `e2e`, `build`, `analyze`) and CI re-running everything the hooks run.
5. Docs: README (setup, scripts), CONTRIBUTING (branching, commits, review, testing), `docs/adr/`.
Deliver exact files and commands; run them when the user wants you to.

## Workflow B — Harden an existing repo
Ordered PR-sized steps: (1) formatter + lint in warn mode, (2) hooks, (3) CI gates, (4) strictness flags wave by wave
(`noImplicitAny` → `strictNullChecks` → … → `strict`), (5) quality gate (Sonar), (6) docs.

## Workflow C — TypeScript standards
Apply/explain `playbooks/tooling/typescript-practices.md` (`unknown` at boundaries, no `const enum`, exhaustive switches, `satisfies`,
small functions, no flag params, runtime validation with Zod/Valibot). Mark team choices as such; the Google TypeScript style guide
is the tie-breaker.

## References
- `playbooks/tooling/tooling-quality.md` — linters per file type, ESLint flat config, Prettier, hooks + CI, SonarQube, Conventional Commits, branching, package managers, dependency management.
- `playbooks/tooling/typescript-practices.md` — compiler flags, typing rules, clean-code heuristics, CI gates.
