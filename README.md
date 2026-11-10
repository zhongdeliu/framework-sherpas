# framework-sherpas

Expert buddy skills for Claude Code, one plugin per frontend framework, plus shared web foundations.
Each framework plugin has a `*-buddy` entry skill that routes to its specialists.

## Plugins

| Plugin | Skills | Status |
|---|---|---|
| [`web-foundations`](plugins/web-foundations/README.md) | 7 framework-agnostic `web-*` skills (architecture docs, testing, performance, security, delivery, CSS, tooling) | available |
| [`angular-sherpa`](plugins/angular-sherpa/README.md) | 12 `angular-*` skills for enterprise Angular (depends on `web-foundations`) | available |
| [`astro-sherpa`](plugins/astro-sherpa/README.md) | `astro-*` skills for Astro 7.x (depends on `web-foundations`) | 8 of 14 available (buddy, architect, islands, content, server, review, audit, testing) |

Plan: [docs/plans/2026-11-04-framework-sherpas.md](docs/plans/2026-11-04-framework-sherpas.md).

## Install
```bash
claude plugin marketplace add /Users/zhongde.liu/Projects/zhongde/framework-sherpas
```
```bash
claude plugin install angular-sherpa@framework-sherpas
```
After pushing this repo to GitHub, others can use `claude plugin marketplace add <owner>/framework-sherpas` instead.

## Layout
```
.claude-plugin/marketplace.json            marketplace listing all plugins
plugins/<plugin>/.claude-plugin/plugin.json plugin manifest
plugins/<plugin>/skills/<skill>/SKILL.md    skill instructions (frontmatter: name, description)
plugins/<plugin>/skills/<skill>/references/ condensed checklists, decision tables, templates
docs/plans/                                 design plans
fixtures/                                   seeded test projects for review/audit probes (never built)
```

## Conventions
- Skill prefix = framework name (`angular-*`, `astro-*`) or `web-*` for framework-agnostic skills.
- A skill only reads its own `references/`; no cross-skill file paths.
- Framework skills keep only the framework-specific part and hand off to `web-*` skills by name, with a fallback to general
  practice when the `web-*` skill isn't installed. Framework plugins declare `web-foundations` as a dependency.
- The skills' guidance is the baseline; existing project conventions override it. Official docs win over anything written here.
