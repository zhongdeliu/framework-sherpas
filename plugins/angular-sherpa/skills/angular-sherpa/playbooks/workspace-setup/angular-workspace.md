# Angular Workspace Configuration

## Build
- Builder: `@angular/build:application` (esbuild + Vite dev server) for new/modern projects. Legacy
  `@angular-devkit/build-angular:browser` (webpack) → migrate via `ng update` migration (see modernize playbook).
- AOT is default since v9. Production config: AOT, prod mode, bundling, minify/mangle, tree-shaking,
  critical CSS inlining. Dev config (`ng serve`) skips these for fast rebuilds + DevTools.
- Set **budgets** in `angular.json` (`initial`, `anyComponentStyle`) — `error` thresholds fail the build; warnings only fail CI if you treat them as errors.
  CLI defaults for new apps: `initial` 500 kB warning / 1 MB error, `anyComponentStyle` 4 kB / 8 kB.

## Environments
- Named configurations (`development`, `staging`, `production`) override builder options.
- `fileReplacements` swap `environment.ts` per config — **everything in it ships to the browser. No secrets.**
- Prefer runtime config (fetch `/config.json` via `provideAppInitializer`) when the same artifact must be
  promoted across environments (build once, deploy many — see delivery playbook).

## Dev proxy
`proxy.conf.json` (registered under `serve.options.proxyConfig`):
```json
{ "/api": { "target": "http://localhost:3000", "secure": false, "changeOrigin": true, "logLevel": "info" } }
```
Avoids CORS in dev without touching prod code. Use a JS proxy config for header injection etc. Restart `ng serve` after changes.

## Template type checking
`tsconfig.json` → `angularCompilerOptions`:
```json
{ "strictTemplates": true, "strictInjectionParameters": true, "strictInputAccessModifiers": true,
  "extendedDiagnostics": { "defaultCategory": "error" } }
```
Levels: basic → full → strict (recommended). `$any()` is the template escape hatch — treat like `as any` (review flag).

## Source maps & bundle analysis
- Source maps on in dev, off (or hidden + uploaded to error tracker) in prod.
- Analyze: `ng build --stats-json` then `esbuild-visualizer --metadata dist/<app>/stats.json --open`
  (or `source-map-explorer`). Check Bundlephobia before adding deps.

## Schematics
Use custom schematics to enforce conventions (feature scaffolds, CRUD, store boilerplate), ship `ng add`
for libraries, and automate migrations. Set project defaults in `angular.json` → `schematics`
(e.g. `style: scss`, `skipTests: false`). Don't add `standalone: true` (default since v19); add `changeDetection: OnPush`
only on ≤v21 (default since v22).

## Debugging
DevTools breakpoints / `debugger`, IDE debuggers (VS Code, WebStorm), **Angular DevTools** (component tree,
state, change-detection profiler, injector tree, signal graph in newer versions).

## Project documentation
| Artifact | Purpose |
|---|---|
| README.md | what, prerequisites, setup, scripts, links |
| CHANGELOG.md | generated from Conventional Commits (semantic-release / release-please) |
| CONTRIBUTING.md | branching, commit format, review process, test expectations |
| API docs | Compodoc for libraries/services |
| Component catalog | Storybook as living documentation |
| Architecture | arc42 / C4 / ADRs in `docs/` (see architect playbook) |
Publish generated docs as a pipeline artifact or static site.

## AI-assisted development
Treat AI output as draft: reviewed for architecture, security, a11y, perf and conventions. Connect agents to
project context (Angular CLI MCP server, Angular's official agent skills — `npx skills add https://github.com/angular/skills` —
skills like this plugin, IDE agents). Follow angular.dev "Develop with AI" and its `best-practices.md` rules file.

## Linting & strictness (Angular part)
Generic tooling (linters per file type, Prettier, hooks, commits, branching, package managers, TS rules) lives in the
`web-sherpa` (tooling) skill. Angular adds:
| Files | Angular tools |
|---|---|
| TypeScript | angular-eslint + eslint-plugin-rxjs (or rxjs-x) on top of typescript-eslint |
| HTML templates | angular-eslint template rules + template accessibility rules |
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
- Compiler strictness on top of TS `strict`: `strictTemplates`, `strictInjectionParameters`, `strictInputAccessModifiers`
  in `angularCompilerOptions` (see "Template type checking" above).
- bun as package manager/script runner works with recent Angular CLI versions — verify for the installed CLI before switching.
- Angular majors: `ng update` + the update.angular.dev guide, one major at a time.
