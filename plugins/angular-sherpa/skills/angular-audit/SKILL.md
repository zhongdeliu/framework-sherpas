---
name: angular-audit
description: Run a whole-repository health audit of an Angular application or workspace — architecture, code quality, reactivity/state, performance, security, testing, delivery/operations, UX/a11y/styling and upgrade health — producing an evidence-based scorecard and a prioritized improvement roadmap. Use when asked to audit, assess, health-check, evaluate tech debt, or onboard onto an existing Angular project.
---

# angular-audit — Angular Health Audit

Output: a Markdown report (default `docs/audit/angular-audit-<YYYY-MM-DD>.md`, or where the user wants) with
scorecard, evidence-backed findings and a Now/Next/Later roadmap. Evidence over opinion; counts over adjectives.

## Step 1 — Inventory
Follow the inventory list in `references/audit-checklist.md`. Collect versions, build/SSR config, strictness, lint/test/CI
setup, delivery files, docs. Record quick counts, e.g.:
```bash
rg -l "@Component\(" src | wc -l                         # components
rg -l "ChangeDetectionStrategy.OnPush" src | wc -l       # OnPush components (≤v21)
rg -l "ChangeDetectionStrategy.(Eager|Default)" src | wc -l   # opted-out components (v22+: OnPush is the default)
rg -l "standalone:\s*false|@NgModule\(" src | wc -l      # NgModule usage
rg --files -g "*.spec.ts" src | wc -l                    # unit specs
rg "loadComponent|loadChildren" src | wc -l              # lazy routes
rg "\*ngIf|\*ngFor" -g "*.html" src | wc -l              # legacy control flow
rg ":\s*any\b|as any" -g "*.ts" src | wc -l              # any usage
```
Use `projects/`, `apps/`, `libs/` instead of `src` for workspaces. If available and cheap, run `npx ng build` (budgets, warnings),
`npm run lint`, `npm test -- --watch=false` (or note why not), `npm audit --omit=dev`, `npm outdated`. Ask before long-running or networked commands.

## Step 2 — Probe
Run the patterns and script probes (teardown ratio, unused deps, widget detection) in `references/red-flag-probes.md`; quote all globs; sample hits and confirm by reading code. Note representative `file:line` evidence.

## Step 3 — Score
For each of the 9 dimensions in `references/audit-checklist.md`, score 0–4 with 2–5 evidence bullets. Mark N/A where a dimension
doesn't apply (e.g. SSR checks in a CSR-only back-office). Weight by context (public/SEO, regulated, team size).
If the app is an Angular Elements widget (`createCustomElement`), apply the widget context module from the checklist
and re-weight host-owned concerns.
Judge against **the project's own Angular version** — don't penalize a v15 app for missing v20 features; list them under upgrade health instead.

## Step 4 — Report
```markdown
# Angular Audit — <project> (<date>)
## Executive summary   (5 bullets: overall health, top 3 risks, top quick win)
## Context             (versions, architecture style, size metrics table)
## Scorecard           | Dimension | Score 0–4 | Trend/notes |
## Findings            (per dimension: ✅ strengths, ⚠️ issues with severity + evidence + recommendation, rule IDs from angular-best-practices.md)
## Roadmap
### Now (≤ 2 weeks: high impact, low effort, risk reducers)
### Next (≤ 1 quarter)
### Later (strategic: upgrades, architecture moves)
## Appendix            (commands run, raw counts, files sampled)
```
Each roadmap item: outcome, effort (S/M/L), owner role, which angular-* skill helps (e.g. "angular-modernize: control-flow migration").

## Guardrails
- Read-only by default: don't modify code during an audit.
- Separate facts (measured) from judgment (recommended). Say when something couldn't be verified.
- Keep it actionable for a team lead: prioritize; don't dump 200 nits.

## References
- `references/audit-checklist.md` — inventory, widget context module, 9 dimensions with checks, scoring scale.
- `references/red-flag-probes.md` — ripgrep probes + script probes.
- `references/angular-best-practices.md` — rule IDs/severity to cite in findings.
