# astro-sherpa

An Astro expert sherpa for Claude Code and other Agent Skills–compatible agents: **one skill, `astro-sherpa`**, for content-driven
sites on Astro 7.x, version-aware back to 5.x. It reads your project, then routes the request to the specialist playbooks it
needs. Built on docs.astro.build and widely accepted frontend engineering practice.

**Stance:** the guidance is the baseline, and existing project conventions override it. Advice targets Astro 7.x but checks
the installed version and adapts. Experimental flags are always labelled as such.

## Usage
Just ask. The sherpa triggers on Astro work ("review this PR", "should this page be on-demand?", "upgrade us to 7"). To go
straight to a playbook, name it first: `/astro-sherpa review`, `/astro-sherpa audit`, `/astro-sherpa islands`.

## Playbooks

| Playbook | Use it for |
|---|---|
| `architect` | Fit check, project structure, rendering strategy per route, ClientRouter vs MPA, prefetch, i18n routing |
| `islands` | Client directives, framework choice, props/slots, shared state, server islands |
| `content` | Content collections, loaders, live collections, Markdown/MDX, CMS, Starlight, SEO basics |
| `server` | Adapters, endpoints, actions, middleware, `src/fetch.ts`, sessions, `astro:env`, route caching |
| `review` | PR/diff review with `AS-<AREA>-NN` rule IDs |
| `audit` | Whole-repo audit, 0–4 scorecard, Now/Next/Later roadmap |
| `testing` | `astro check`, Vitest, Container API, Playwright against preview |
| `performance` | JS budget, images/fonts, caching, build performance |
| `security` | `set:html`, CSP, actions/endpoint security, secrets |
| `delivery` | Hosting, adapters in production, containers, CI, CDN caching |
| `styling` | Scoped styles, Tailwind, theming |
| `workspace-setup` | New project, tsconfig, `astro check`, linting for `.astro`, agent tooling |
| `modernize` | Upgrades, flag graduations, migrating to Astro |

Framework-agnostic topics are handed off to `web-sherpa` in [`web-foundations`](../web-foundations/README.md), which this
plugin declares as a dependency.

## Agents (Claude Code)

| Agent | What it does |
|---|---|
| `astro-reviewer` | Runs the `review` playbook in a subagent and returns the review. Read-only, never posts to the PR |
| `astro-auditor` | Runs the `audit` playbook in a subagent and writes the report (default `docs/audit/astro-audit-<date>.md`). Runs networked commands only when the request approves them |

The sherpa always delegates reviews and audits to them, even for a one-file PR; you can also @-mention them (`@astro-sherpa:astro-reviewer`). Outside Claude
Code, the sherpa runs both playbooks inline.

## Install
After adding the `framework-sherpas` marketplace (see the [repository README](../../README.md)):
```bash
claude plugin install astro-sherpa@framework-sherpas
```
For live API checks, also connect the Astro Docs MCP server:
```bash
claude mcp add --transport http astro-docs https://mcp.docs.astro.build/mcp
```

## Layout
```
skills/astro-sherpa/SKILL.md                    entry point: project read, routing, orchestration, core opinions
skills/astro-sherpa/references/                 version-matrix.md, astro-best-practices.md, red-flag-probes.md (shared)
skills/astro-sherpa/playbooks/<name>/           PLAYBOOK.md + its reference files
agents/astro-reviewer.md, agents/astro-auditor.md
```

## Maintenance notes
- `references/astro-best-practices.md` and `references/red-flag-probes.md` serve both `review` and `audit`, and the version matrix
  serves the entry point and `modernize`. There is one copy of each. Re-run the probes against `fixtures/astro/flawed-ssr` after
  editing them (see its `EXPECTED.md`).
- `references/version-matrix.md` changes with every Astro minor. Review it after each release post on astro.build/blog and after
  every major's upgrade guide.
- A new playbook needs a row in the routing table in `SKILL.md` and, if it adds trigger words, in the skill `description`
  (max 1,536 characters).
- Keep references as short checklists and decision tables in our own words; when official Astro guidance changes,
  docs.astro.build wins over anything written here.
