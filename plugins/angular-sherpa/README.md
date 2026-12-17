# angular-sherpa

An Angular expert sherpa for Claude Code and other Agent Skills–compatible agents: **one skill, `angular-sherpa`**, for enterprise
Angular work. It reads your project, then routes the request to the specialist playbooks it needs. Built on the official Angular
guidance (angular.dev, style guide, best practices) and widely accepted frontend engineering practice, with version-aware advice.

**Stance:** the guidance is the baseline, and existing project conventions override it. Advice targets modern Angular (v20+)
but checks the installed version and adapts.

## Usage
Just ask. The sherpa triggers on Angular work ("review this PR", "signals or RxJS here?", "plan our v22 upgrade"). To go
straight to a playbook, name it first: `/angular-sherpa review`, `/angular-sherpa audit`, `/angular-sherpa state-data`.

## Playbooks

| Playbook | Use it for |
|---|---|
| `architect` | Structure, architecture patterns, monorepo/MFE, rendering strategy, cross-cutting concerns, ADR/C4/arc42 |
| `state-data` | State placement, signals/RxJS, NgRx/SignalStore, API layer, codegen, WebSocket/SSE, caching |
| `review` | PR/diff review with rule IDs, severities and fixes |
| `audit` | Whole-repo health audit, 0–4 scorecard, Now/Next/Later roadmap |
| `testing` | TestBed, Vitest/Jest, harnesses, `HttpTestingController`, marbles, signals |
| `performance` | Change detection/zoneless, `@defer`, budgets, hydration, Angular DevTools, SSR profiling |
| `security` | Sanitization, Trusted Types, `bypassSecurityTrust*`, interceptors, guards, SSR `allowedHosts`/SSRF |
| `delivery` | `ng build` configs, runtime config, SSR deploy, library publishing, Elements bundles |
| `styling` | View encapsulation, `::ng-deep` alternatives, `:host`, Material/CDK theming |
| `workspace-setup` | `angular.json`, builders, schematics, `strictTemplates`, environments, proxy, angular-eslint |
| `modernize` | `ng update`, standalone/control-flow/signals/zoneless/Vitest/application-builder migrations |

Each playbook holds only the Angular-specific part. Framework-agnostic topics (OWASP baseline, CI/CD templates, CWV, Playwright,
CSS methodology, TypeScript rules) are handed off to `web-sherpa` in [`web-foundations`](../web-foundations/README.md), which this
plugin declares as a dependency.

## Agents (Claude Code)

| Agent | What it does |
|---|---|
| `angular-reviewer` | Runs the `review` playbook in a subagent and returns the review. Read-only, never posts to the PR |
| `angular-auditor` | Runs the `audit` playbook in a subagent and writes the report. Runs networked commands only when the request approves them |

The sherpa always delegates reviews and audits to them, even for a one-file PR; you can also @-mention them (`@angular-sherpa:angular-reviewer`). Outside Claude
Code, the sherpa runs both playbooks inline.

## Install
After adding the `framework-sherpas` marketplace (see the [repository README](../../README.md)):
```bash
claude plugin install angular-sherpa@framework-sherpas
```
For Copilot, Codex, Cursor and other agents, see [Other agents](../../README.md#other-agents-copilot-codex-cursor-).
Install `web-sherpa` too, since dependencies only resolve in Claude Code.

## Layout
```
skills/angular-sherpa/SKILL.md                  entry point: project read, routing, orchestration, core opinions
skills/angular-sherpa/references/               version-matrix.md, angular-best-practices.md, red-flag-probes.md (shared)
skills/angular-sherpa/playbooks/<name>/         PLAYBOOK.md + its reference files
agents/angular-reviewer.md, agents/angular-auditor.md
```

## Maintenance notes
- `references/angular-best-practices.md` and `references/red-flag-probes.md` serve both `review` and `audit`, and
  `references/version-matrix.md` serves the entry point and `modernize`. There is one copy of each.
- The version matrix and the migration names in `playbooks/modernize/migration-playbook.md` change with each Angular release.
  Review them after every major.
- A new playbook needs a row in the routing table in `SKILL.md` and, if it adds trigger words, in the skill `description`
  (max 1,536 characters).
- Keep references as short checklists and decision tables in our own words; when official Angular guidance
  changes, angular.dev wins over anything written here.
