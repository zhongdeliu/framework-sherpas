# Code Quality Tooling, Git & Dependencies

## Linters per file type
| Files | Tools | Scripts |
|---|---|---|
| TypeScript | ESLint + typescript-eslint + angular-eslint + eslint-plugin-rxjs (or rxjs-x), Prettier | `lint:ts`, `lint:ts:fix` |
| HTML templates | angular-eslint template rules, Prettier (HTMLHint optional) | `lint:html` |
| (S)CSS | Stylelint + stylelint-config-standard(-scss), Prettier | `lint:css`, `lint:css:fix` |
| Tests | eslint-plugin-jest / vitest, eslint-plugin-playwright | part of `lint:ts` |
| Gherkin | gherkin-lint, prettier-plugin-gherkin | `lint:gherkin` |
| JSON / Markdown | eslint-plugin-jsonc, markdownlint-cli2, Prettier | `lint:json`, `lint:md` |

Principle: Prettier owns formatting, ESLint owns correctness and consistency. With both configured,
EditorConfig becomes optional. Reviews should never discuss formatting.

### Baseline flat config (eslint.config.ts / .js)
```ts
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
      prettier,
    ],
    processor: angular.processInlineTemplates,
    languageOptions: { parserOptions: { projectService: true } },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
  },
);
```
Prettier baseline: `{ "endOfLine": "lf", "printWidth": 120, "singleQuote": true, "trailingComma": "all" }`.

When adding lint to an existing project: run without `--fix` first, understand the error classes,
tune rules with the team, then autofix.

## Git hooks + CI
- husky + lint-staged on `pre-commit`: eslint --fix / stylelint --fix / prettier --write on staged files only.
- commitlint on `commit-msg` with Conventional Commits.
- Hooks are bypassable (`--no-verify`) → **CI must re-run lint, typecheck, tests**.
- SonarQube (or similar) adds a quality gate: bugs, vulnerabilities, hotspots, smells, duplication,
  coverage trend. Run with `sonar.qualitygate.wait=true` so the pipeline fails on a red gate.
  SonarQube for IDE surfaces the same rules locally.

## Conventional Commits & changelog
`<type>(<scope>): <description>` + optional body/footer (`BREAKING CHANGE:`).
Types: `feat, fix, perf, refactor, docs, style, test, build, ci, chore, revert`.
Benefits: generated CHANGELOG, automatic SemVer bump, release triggers, readable history.
Tools: commitlint, conventional-changelog / release-please / semantic-release.

## Branching strategies
| Strategy | Fits |
|---|---|
| Trunk-based + short-lived branches + feature flags | Mature teams, continuous delivery (preferred) |
| Git Flow (main/develop/feature/release/hotfix) | Enterprise with scheduled releases |
| Release branches (`release/x.y`) | Multiple supported versions in parallel |
| Forking workflow | Open source / external contributors |
Whatever the strategy: squash a user story into one meaningful commit before merging (linear, revertable history).

## Package managers
| | Lockfile | CI install |
|---|---|---|
| npm | package-lock.json | `npm ci` |
| Yarn (berry) | yarn.lock | `yarn install --immutable` |
| pnpm | pnpm-lock.yaml | `pnpm install --frozen-lockfile` |
Exactly one lockfile committed, one package manager per repo. pnpm's strict isolation catches undeclared deps.
bun works as package manager/script runner with recent Angular CLI versions — verify support for the installed CLI before switching.

## Dependency management tasks
- Choose libraries by maturity, maintenance activity, license, ecosystem fit.
- `dependencies` vs `devDependencies` with intent; remove unused deps (attack surface + bundle).
- Planned upgrade cadence (not ad hoc); Angular majors via `ng update` + update.angular.dev guide.
- Validate upgrades with lint + tests + production build before merge.
- Track deprecations; generate SBOM (CycloneDX: `cyclonedx-npm --output-file dist/sbom.json`),
  ingest into Dependency-Track for governance.
- Security: `npm audit` in CI, Dependabot/Renovate/Snyk/Socket, review postinstall scripts and provenance.
