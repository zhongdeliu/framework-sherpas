# framework-sherpas

Expert buddy skills for Claude Code, one plugin per frontend framework, plus shared web foundations.
Each framework plugin has a `*-buddy` entry skill that routes to its specialists.

## Plugins

| Plugin | Skills | Status |
|---|---|---|
| [`angular-sherpa`](plugins/angular-sherpa/README.md) | 12 `angular-*` skills for enterprise Angular | available |
| `astro-sherpa` | 14 `astro-*` skills for Astro 7.x | planned |
| `web-foundations` | 7 framework-agnostic `web-*` skills (architecture docs, testing, performance, security, delivery, CSS, tooling) | planned |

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
```

## Conventions
- Skill prefix = framework name (`angular-*`, `astro-*`) or `web-*` for framework-agnostic skills.
- A skill only reads its own `references/`; no cross-skill file paths.
- The skills' guidance is the baseline; existing project conventions override it. Official docs win over anything written here.
