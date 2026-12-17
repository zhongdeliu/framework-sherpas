# astro-sherpa

An Astro expert buddy for Claude Code and other Agent Skills–compatible agents: `astro-*` skills for content-driven sites on Astro 7.x, version-aware back to 5.x,
built on docs.astro.build and widely accepted frontend engineering practice.

**Stance:** the skills' guidance is the baseline, and existing project conventions override it. Advice targets Astro 7.x but
checks the installed version and adapts. Experimental flags are always labelled as such.

## Skills

| Skill | Use it for | Status |
|---|---|---|
| `astro-buddy` | **Entry point.** Astro Q&A, fit check, routing to the right specialist | available |
| `astro-architect` | Fit check, project structure, rendering strategy per route, ClientRouter vs MPA, prefetch, i18n routing | available |
| `astro-islands` | Client directives, framework choice, props/slots, shared state, server islands | available |
| `astro-content` | Content collections, loaders, live collections, Markdown/MDX, CMS, SEO basics | available |
| `astro-server` | Adapters, endpoints, actions, middleware, `src/fetch.ts`, sessions, `astro:env`, route caching | available |
| `astro-review` | PR/diff review with rule IDs | available |
| `astro-audit` | Whole-repo audit, scorecard, roadmap | available |
| `astro-testing` | Vitest, Container API, Playwright against preview | available |
| `astro-performance` | JS budget, images/fonts, build performance | available |
| `astro-security` | `set:html`, CSP, actions/endpoint security, secrets | available |
| `astro-delivery` | Hosting, adapters in production, CI, CDN caching | available |
| `astro-styling` | Scoped styles, Tailwind, theming | available |
| `astro-workspace-setup` | New project, tsconfig, `astro check`, linting for `.astro` | available |
| `astro-modernize` | Upgrades, flag graduations, migrating to Astro | available |

Each skill holds only the Astro-specific part and reads only its own `references/`. Framework-agnostic topics are handed off by
name to the `web-*` skills in [`web-foundations`](../web-foundations/README.md), which this plugin declares as a dependency.

## Install
After adding the `framework-sherpas` marketplace (see the [repository README](../../README.md)):
```bash
claude plugin install astro-sherpa@framework-sherpas
```
For live API checks, also connect the Astro Docs MCP server:
```bash
claude mcp add --transport http astro-docs https://mcp.docs.astro.build/mcp
```

## Maintenance notes
- `astro-review` and `astro-audit` share `astro-best-practices.md` and `red-flag-probes.md` (deliberate copies — update both).
  Re-run the probes against `fixtures/astro/flawed-ssr` after editing them (see its `EXPECTED.md`).
- `version-matrix.md` (astro-buddy, later also astro-modernize) changes with every Astro minor — review it after each release post
  on astro.build/blog and after every major's upgrade guide.
- Keep references as short checklists and decision tables in our own words; when official Astro guidance changes,
  docs.astro.build wins over anything written here.
