# framework-sherpas

Expert sherpas for Claude Code and other Agent Skills–compatible agents (GitHub Copilot, Codex, Cursor, Gemini CLI, …): one skill
per frontend framework, plus shared web foundations. You only ever talk to the sherpa. It reads your project, then picks and
combines the specialist **playbooks** it needs: architecture, review, audit, testing, performance, security and so on.

## Plugins

| Plugin | Entry skill | Playbooks | Agents |
|---|---|---|---|
| [`web-foundations`](plugins/web-foundations/README.md) | `web-sherpa` | 7 framework-agnostic: architecture docs, testing, performance, security, delivery, CSS, tooling | — |
| [`angular-sherpa`](plugins/angular-sherpa/README.md) | `angular-sherpa` | 11 for enterprise Angular | `angular-reviewer`, `angular-auditor` |
| [`astro-sherpa`](plugins/astro-sherpa/README.md) | `astro-sherpa` | 13 for Astro 7.x | `astro-reviewer`, `astro-auditor` |

Framework plugins depend on `web-foundations`. Plan: [docs/plans/2026-11-04-framework-sherpas.md](docs/plans/2026-11-04-framework-sherpas.md).

## How it works
```
you ──▶ astro-sherpa (SKILL.md: project read, routing table, core opinions)
          ├─ reads playbooks/review/PLAYBOOK.md ─▶ its reference files, only when a step needs them
          ├─ delegates heavy jobs ─▶ astro-reviewer / astro-auditor agents (Claude Code)
          └─ hands generic topics ─▶ web-sherpa (security, testing, CI/CD, …)
```
- **One skill per plugin.** The agent sees one description per installed plugin instead of dozens. Playbooks are plain Markdown
  inside the skill folder and only load when the sherpa routes to them (progressive disclosure).
- **Invoke it** by asking normally ("review this PR", "why is this island hydrating twice?"), since the sherpa triggers on
  framework work. You can also call it directly with a playbook name as the first word: `/astro-sherpa review`, `/angular-sherpa audit`,
  `/web-sherpa security`. In Claude Code the full names are `astro-sherpa:astro-sherpa` etc.; the `/` menu completes them.
- **Named agents** (Claude Code only): the reviewer and auditor run the `review` / `audit` playbooks in a subagent, so a long
  review doesn't fill the main conversation. The sherpa always delegates reviews and audits to them; you can also call them yourself
  (`@astro-sherpa:astro-reviewer`). They're read-only except for the audit report file. They never post to a PR.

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
Check manifests, skills and agents with `claude plugin validate ./plugins/<plugin>`.

### Other agents (Copilot, Codex, Cursor, …)
The plugin wrapper and the named agents are Claude Code–only. Each sherpa folder under `plugins/<plugin>/skills/` is a plain
Agent Skills folder (`SKILL.md` + `playbooks/` + `references/`) that works on its own. Without the agents, the sherpa runs review
and audit inline. Install them with the [`skills` CLI](https://github.com/vercel-labs/skills), which places them in the right
directory for each agent you pick:
```bash
npx skills add <github-user>/framework-sherpas
```
Or copy/symlink the sherpa folders into the agent's skills directory yourself (personal or per project; e.g. `~/.claude/skills/` or
`.claude/skills/` for Claude Code — check your agent's docs for its path). Plugin dependencies aren't resolved outside Claude
Code, so install `web-sherpa` alongside a framework sherpa. Without it, the framework sherpa falls back to general practice for
generic topics.

## Layout
```
.claude-plugin/marketplace.json                         marketplace listing all plugins
plugins/<plugin>/.claude-plugin/plugin.json              plugin manifest
plugins/<plugin>/skills/<sherpa>/SKILL.md                entry point: project read, routing table, orchestration rules, core opinions
plugins/<plugin>/skills/<sherpa>/references/             shared by several playbooks (version matrix, rule catalog, probes)
plugins/<plugin>/skills/<sherpa>/playbooks/<name>/PLAYBOOK.md   specialist workflow
plugins/<plugin>/skills/<sherpa>/playbooks/<name>/*.md          its condensed checklists, decision tables, templates
plugins/<plugin>/agents/<name>.md                        named subagents (Claude Code)
docs/plans/                                              design plans
fixtures/                                                seeded test projects for review/audit probes (never built)
```

## Conventions
- One user-facing skill per plugin: `angular-sherpa`, `astro-sherpa`, `web-sherpa`. Specialists are playbooks, not skills.
- Paths inside a sherpa (in `SKILL.md`, playbooks and references) are relative to the sherpa's folder. Nothing points into
  another skill's folder. Agents reach playbooks via `${CLAUDE_PLUGIN_ROOT}`.
- Playbooks hand off by name: to another playbook in the same sherpa, or to `web-sherpa` (topic) for framework-agnostic
  depth, with a fallback to general practice when `web-sherpa` isn't installed.
- Framework sherpas keep only the framework-specific part; whatever reads the same for every framework lives in `web-sherpa`, once.
- The sherpas' guidance is the baseline; existing project conventions override it. Official docs win over anything written here.
