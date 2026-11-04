# angular-sherpa

An Angular expert buddy for Claude Code: 12 skills (`angular-*`) for enterprise Angular work, built on the official
Angular guidance (angular.dev, style guide, best practices) and widely accepted frontend engineering practice,
with version-aware advice.

**Stance:** the skills' guidance is the baseline, and existing project conventions override it. Advice targets modern Angular (v20+)
but checks the installed version and adapts.

## Skills

| Skill | Use it for |
|---|---|
| `angular-buddy` | **Entry point.** Angular Q&A, design discussions, and routing to the right specialist |
| `angular-architect` | Structure, architecture patterns, monorepo/MFE, rendering strategy, ADR/C4/arc42 |
| `angular-state-data` | State placement, signals/RxJS, NgRx/SignalStore, API layer, codegen, WebSocket/SSE, caching |
| `angular-review` | PR/diff review with rule IDs, severities and fixes |
| `angular-audit` | Whole-repo health audit, 0–4 scorecard, Now/Next/Later roadmap |
| `angular-testing` | Test strategy, Vitest/Jest/TestBed, Playwright E2E/visual, BDD/Gherkin |
| `angular-performance` | Core Web Vitals, bundles, change detection/zoneless, profiling, Lighthouse CI/k6 |
| `angular-security` | XSS/CSP/Trusted Types, auth & tokens, CSRF/CORS, SSR/SSRF, supply chain, OWASP |
| `angular-delivery` | CI/CD, Docker/nginx, K8s/Helm, deployment strategies, feature flags, observability |
| `angular-styling` | SCSS structure, BEM/ITCSS, tokens/theming, responsive, resilient CSS |
| `angular-workspace-setup` | New/hardened workspace: strict TS, ESLint/Prettier/Stylelint, hooks, env config |
| `angular-modernize` | `ng update`, standalone/control-flow/signals/zoneless/Vitest/application-builder migrations |

Each skill is **self-contained**: its own `SKILL.md` plus a `references/` folder. Skills never reference each
other's files, so any single skill folder can be shared on its own.

## Install
After adding the `framework-sherpas` marketplace (see the [repository README](../../README.md)):
```bash
claude plugin install angular-sherpa@framework-sherpas
```
To use skills standalone, copy one or more folders from `skills/`
into the tool's skills directory, for example `~/.claude/skills/` or `.claude/skills/` inside a project.

## Maintenance notes
- `angular-review` and `angular-audit` share `angular-best-practices.md` and `red-flag-probes.md`, and `angular-buddy` and
  `angular-modernize` share `version-matrix.md`. These are deliberate copies (to keep skills self-contained), so update both.
- `version-matrix.md` and the migration names in `migration-playbook.md` change with each Angular release.
  Review them after every major.
- Keep references as short checklists and decision tables in our own words; when official Angular guidance
  changes, angular.dev wins over anything written here.
