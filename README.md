# framework-sherpas

Expert buddy skills for Claude Code and other Agent Skills–compatible agents (GitHub Copilot, Codex, Cursor, Gemini CLI, …), one plugin per frontend framework, plus shared web foundations.
Each framework plugin has a `*-buddy` entry skill that routes to its specialists.

## Plugins

| Plugin | Skills | Status |
|---|---|---|
| [`web-foundations`](plugins/web-foundations/README.md) | 7 framework-agnostic `web-*` skills (architecture docs, testing, performance, security, delivery, CSS, tooling) | available |
| [`angular-sherpa`](plugins/angular-sherpa/README.md) | 12 `angular-*` skills for enterprise Angular (depends on `web-foundations`) | available |
| [`astro-sherpa`](plugins/astro-sherpa/README.md) | 14 `astro-*` skills for Astro 7.x (depends on `web-foundations`) | available |

Plan: [docs/plans/2026-11-04-framework-sherpas.md](docs/plans/2026-11-04-framework-sherpas.md).

## Install
Add the marketplace once, then install the plugins you want. Framework plugins pull in `web-foundations` automatically.
```bash
claude plugin marketplace add <github-user>/framework-sherpas
```
```bash
claude plugin install astro-sherpa@framework-sherpas
```
```bash
claude plugin install angular-sherpa@framework-sherpas
```
Installed plugins are available in every Claude Code session. Remove them with `claude plugin uninstall <plugin>@framework-sherpas`
and the marketplace with `claude plugin marketplace remove framework-sherpas`.

### Local development
From a clone, register the checkout instead of GitHub:
```bash
claude plugin marketplace add ./framework-sherpas
```
To try plugins for a single session without installing anything:
```bash
claude --plugin-dir ./framework-sherpas/plugins/astro-sherpa --plugin-dir ./framework-sherpas/plugins/web-foundations
```

### Other agents (Copilot, Codex, Cursor, …)
The plugin wrapper is Claude Code–only, but every skill folder under `plugins/<plugin>/skills/` is a plain Agent Skills
folder (`SKILL.md` + `references/`) that works on its own. Install them with the [`skills` CLI](https://github.com/vercel-labs/skills),
which places them in the right directory for each agent you pick:
```bash
npx skills add <github-user>/framework-sherpas
```
Or copy/symlink skill folders into the agent's skills directory yourself (personal or per project; e.g. `~/.claude/skills/` or
`.claude/skills/` for Claude Code — check your agent's docs for its path). Plugin dependencies aren't resolved outside Claude
Code, so install the `web-*` skills alongside the framework skills; a skill copied alone falls back to general practice for
those hand-offs.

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
