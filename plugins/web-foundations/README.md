# web-foundations

Framework-agnostic web frontend expertise for Claude Code and other Agent Skills–compatible agents: **one skill, `web-sherpa`**,
with seven playbooks. The framework sherpas (`angular-sherpa`, `astro-sherpa`) keep only the framework-specific part of each topic
and hand off here for the rest. You can also use `web-sherpa` directly for questions that aren't tied to one framework:
`/web-sherpa security`, `/web-sherpa testing`, or just ask.

## Playbooks

| Playbook | Use it for |
|---|---|
| `architecture` | Pattern catalog and decision table, clean/hexagonal, MFE checklist, workspace models, rendering concepts, C4/arc42/ADR |
| `testing` | Risk-based test strategy, coverage/mutation, Playwright E2E/visual, BDD/Gherkin, other test types |
| `performance` | Core Web Vitals, symptom → cause map, loading patterns, server/CDN delivery, Lighthouse CI/WebPageTest/k6, DevTools |
| `security` | OWASP Top 10 mapping, XSS sinks, CSP/Trusted Types, headers, CSRF/CORS, auth & sessions, SSR rules, supply chain |
| `delivery` | CI/CD pipelines, static hosting/nginx/Docker/K8s/Helm, deployment strategies, feature flags, GitOps, IaC, observability |
| `css-architecture` | BEM/ITCSS/CUBE/utility-first, global layers, tokens/theming, responsive, resilient CSS, Do/Don't review |
| `tooling` | ESLint/Prettier/Stylelint, hooks + commitlint, branching, package managers, dependency management, TypeScript rules |

The skill folder (`skills/web-sherpa/`) is self-contained and can be shared on its own.

## Install
After adding the `framework-sherpas` marketplace (see the [repository README](../../README.md)):
```bash
claude plugin install web-foundations@framework-sherpas
```
Installing a framework plugin installs this one too.

## Maintenance notes
- Keep framework names out of these playbooks except as examples; framework APIs belong in the framework sherpas.
- Framework playbooks refer to these as `web-sherpa` (topic) — renaming a playbook here means updating those hand-offs.
- Keep references as short checklists and decision tables in our own words; official specs and docs (OWASP, MDN, web.dev,
  tool docs) win over anything written here.
