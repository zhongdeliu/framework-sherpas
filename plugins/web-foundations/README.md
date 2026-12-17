# web-foundations

Framework-agnostic web frontend skills (`web-*`) for Claude Code and other Agent Skills–compatible agents. The framework plugins (`angular-sherpa`, and `astro-sherpa`
later) keep only the framework-specific part of each topic and hand off here for the rest. You can also use these skills
directly for questions that aren't tied to one framework.

## Skills

| Skill | Use it for |
|---|---|
| `web-architecture` | Pattern catalog and decision table, clean/hexagonal, MFE checklist, workspace models, rendering concepts, C4/arc42/ADR |
| `web-testing` | Risk-based test strategy, coverage/mutation, Playwright E2E/visual, BDD/Gherkin, other test types |
| `web-performance` | Core Web Vitals, symptom → cause map, loading patterns, server/CDN delivery, Lighthouse CI/WebPageTest/k6, DevTools |
| `web-security` | OWASP Top 10 mapping, XSS sinks, CSP/Trusted Types, headers, CSRF/CORS, auth & sessions, SSR rules, supply chain |
| `web-delivery` | CI/CD pipelines, static hosting/nginx/Docker/K8s/Helm, deployment strategies, feature flags, GitOps, IaC, observability |
| `web-css-architecture` | BEM/ITCSS/CUBE/utility-first, global layers, tokens/theming, responsive, resilient CSS, Do/Don't review |
| `web-tooling` | ESLint/Prettier/Stylelint, hooks + commitlint, branching, package managers, dependency management, TypeScript rules |

Each skill reads only its own `references/` folder, so any single skill folder can be shared on its own.

## Install
After adding the `framework-sherpas` marketplace (see the [repository README](../../README.md)):
```bash
claude plugin install web-foundations@framework-sherpas
```
Installing a framework plugin installs this one too.

## Maintenance notes
- Keep framework names out of these references except as examples; framework APIs belong in the framework plugins.
- Keep references as short checklists and decision tables in our own words; official specs and docs (OWASP, MDN, web.dev,
  tool docs) win over anything written here.
