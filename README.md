# zl-angular-expert

An Angular expert buddy for Claude Code: 12 skills (`zla-*`) for enterprise Angular work, built on the official
Angular guidance (angular.dev, style guide, best practices) and widely accepted frontend engineering practice,
with version-aware advice.

**Stance:** the skills' guidance is the baseline, and existing project conventions override it. Advice targets modern Angular (v20+)
but checks the installed version and adapts.

## Skills

| Skill | Use it for |
|---|---|
| `zla-buddy` | **Entry point.** Angular Q&A, design discussions, and routing to the right specialist |
| `zla-architect` | Structure, architecture patterns, monorepo/MFE, rendering strategy, ADR/C4/arc42 |
| `zla-state-data` | State placement, signals/RxJS, NgRx/SignalStore, API layer, codegen, WebSocket/SSE, caching |
| `zla-review` | PR/diff review with rule IDs, severities and fixes |
| `zla-audit` | Whole-repo health audit, 0–4 scorecard, Now/Next/Later roadmap |
| `zla-testing` | Test strategy, Vitest/Jest/TestBed, Playwright E2E/visual, BDD/Gherkin |
| `zla-performance` | Core Web Vitals, bundles, change detection/zoneless, profiling, Lighthouse CI/k6 |
| `zla-security` | XSS/CSP/Trusted Types, auth & tokens, CSRF/CORS, SSR/SSRF, supply chain, OWASP |
| `zla-delivery` | CI/CD, Docker/nginx, K8s/Helm, deployment strategies, feature flags, observability |
| `zla-css-architecture` | SCSS structure, BEM/ITCSS, tokens/theming, responsive, resilient CSS |
| `zla-workspace-setup` | New/hardened workspace: strict TS, ESLint/Prettier/Stylelint, hooks, env config |
| `zla-modernize` | `ng update`, standalone/control-flow/signals/zoneless/Vitest/application-builder migrations |

Each skill is **self-contained**: its own `SKILL.md` plus a `references/` folder. Skills never reference each
other's files, so any single skill folder can be shared on its own.

## Install

### As a Claude Code plugin (local)
```bash
claude plugin marketplace add /Users/zhongde.liu/Projects/zhongde/zl-angular-expert
```
```bash
claude plugin install zl-angular-expert@zl-angular-expert
```
After pushing this repo to GitHub, others can use `claude plugin marketplace add <owner>/<repo>` instead.

### As standalone skills (any Agent Skills–compatible tool)
Copy one or more folders from `skills/` into the tool's skills directory, for example `~/.claude/skills/` for
personal Claude Code skills or `.claude/skills/` inside a project.

## Layout
```
.claude-plugin/plugin.json        plugin manifest
.claude-plugin/marketplace.json   single-plugin marketplace
skills/zla-*/SKILL.md             skill instructions (frontmatter: name, description)
skills/zla-*/references/*.md      condensed checklists, decision tables, templates
```

## Maintenance notes
- `zla-review` and `zla-audit` share `angular-best-practices.md` and `red-flag-probes.md`, and `zla-buddy` and
  `zla-modernize` share `version-matrix.md`. These are deliberate copies (to keep skills self-contained), so update both.
- `version-matrix.md` and the migration names in `migration-playbook.md` change with each Angular release.
  Review them after every major.
- Keep references as short checklists and decision tables in our own words; when official Angular guidance
  changes, angular.dev wins over anything written here.
