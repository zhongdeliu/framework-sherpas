---
name: astro-audit
description: Run a whole-repository health audit of an Astro site or monorepo package — architecture and rendering strategy, code quality, islands and client JS, content and SEO, server features, performance, security, testing, delivery and upgrade health — producing an evidence-based 0–4 scorecard and a prioritized Now/Next/Later roadmap. Use when asked to audit, assess, health-check, evaluate tech debt, or onboard onto an existing Astro project (including Starlight docs sites).
---

# astro-audit — Astro Health Audit

Output: a Markdown report (default `docs/audit/astro-audit-<YYYY-MM-DD>.md`, or where the user wants) with scorecard,
evidence-backed findings and a Now/Next/Later roadmap. Evidence over opinion; counts over adjectives.

## Step 1 — Inventory
Follow the inventory list in `references/audit-checklist.md`: versions, config, reserved files, tsconfig, lint/test/CI, hosting
files, docs, quick counts. If available and cheap, run `npx astro info`, `npx astro check`, `npx astro build --timings`,
`npm audit --omit=dev`, `npm outdated` (or note why not). Ask before long-running or networked commands.

## Step 2 — Probe
Run the patterns and script probes in `references/red-flag-probes.md`; quote all globs; sample hits and confirm by reading code.
Note representative `file:line` evidence. Before reporting an API as removed or deprecated, check it against the **installed**
version (version matrix in astro-buddy, or the Astro Docs MCP / docs.astro.build) — a 5.x repo using `src/content/config.ts`
is upgrade debt, not a defect.

## Step 3 — Score
Pick the context module (content site, docs site, app-like SSR) from the checklist and weight accordingly. For each of the 10
dimensions score 0–4 with 2–5 evidence bullets; mark N/A where a dimension doesn't apply (server features on a fully static
site). Missing newer features go under upgrade health, not as defects.

## Step 4 — Report
```markdown
# Astro Audit — <project> (<date>)
## Executive summary   (5 bullets: overall health, top 3 risks, top quick win)
## Context             (Astro/integration versions, adapter/output, context module, size metrics table)
## Scorecard           | Dimension | Score 0–4 | Notes |
## Findings            (per dimension: ✅ strengths, ⚠️ issues with severity + evidence + recommendation, AS-* rule IDs)
## Roadmap
### Now (≤ 2 weeks: high impact, low effort, risk reducers)
### Next (≤ 1 quarter)
### Later (strategic: upgrades, rendering/hosting moves)
## Appendix            (commands run, raw counts, files sampled)
```
Each roadmap item: outcome, effort (S/M/L), owner role, which skill helps (e.g. "astro-islands: downgrade 14 `client:load`
islands", "astro-modernize: 5 → 7 upgrade").

## Guardrails
- Read-only by default: don't modify code during an audit (`astro build` writes only `dist/` — say so before running it).
- Separate facts (measured) from judgment (recommended). Say when something couldn't be verified.
- Keep it actionable for a team lead: prioritize; don't dump 200 nits.
- Never present an experimental feature as a missing must-have.

## Hand-offs
Generic CI/CD, security-header, CWV and test-strategy depth → `web-delivery`, `web-security`, `web-performance`, `web-testing`.
If a skill isn't installed, apply general audit practice.

## References
- `references/audit-checklist.md` — inventory, context modules, 10 dimensions with checks, scoring scale.
- `references/red-flag-probes.md` — ripgrep probes + script probes.
- `references/astro-best-practices.md` — rule IDs/severity to cite in findings.
