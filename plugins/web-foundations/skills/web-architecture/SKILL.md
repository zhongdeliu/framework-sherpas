---
name: web-architecture
description: Framework-agnostic web frontend architecture. Use to choose between feature-based, layered, clean, hexagonal, modular or micro-frontend architectures, apply SOLID/DDD principles, decide monorepo vs multi-repo (Nx, Turborepo), compare rendering strategies (CSR/SSR/SSG/islands) conceptually, or write architecture docs (ADR, C4, arc42, docs as code). Framework skills (angular-architect, astro-architect) hand off here for the generic parts; use this directly when the question isn't tied to one framework.
---

# web-architecture — Frontend Architecture Foundations

Goal: the simplest architecture that fits the team, domain and delivery constraints — and a clear path to evolve it.

## Step 0 — Context
Detect the stack (`package.json`, `angular.json`, `astro.config.*`, `nx.json`, workspace config) and the drivers: team count/size,
release independence, domain complexity, public/SEO vs internal, expected lifetime. If a framework skill is installed for the
detected framework, it owns the framework mapping — this skill supplies patterns, trade-offs and documentation.

## Workflows
### A. Choose an architecture
1. Business capabilities → features (bounded contexts), named in the domain's language.
2. Pick with the decision table in `references/architecture-patterns.md`. Default: **feature-based**, layered inside complex features.
3. Boundaries: `core/` singletons, `shared/` dumb UI + utils, feature public APIs; lint-enforced (Nx boundaries / Sheriff / eslint-plugin-boundaries).
4. Deliver: folder tree, dependency rules, ADR per significant choice.

### B. Evaluate an existing architecture
Map actual structure and dependency direction (`npx madge --circular --extensions ts src/`), compare with principles (SoC, SRP,
DIP, bounded contexts), report strengths, violations with file evidence, risk and an **incremental** migration path (strangler).

### C. Workspace / scaling (monorepo, multi-repo, micro-frontends)
Use the workspace table in `references/workspace-docs.md`; require a concrete driver (independent release trains, team autonomy,
legacy migration) before recommending MFEs; then apply the MFE checklist.

### D. Architecture documentation
Markdown in `docs/architecture/` and `docs/adr/`: C4 diagrams (Mermaid / C4-PlantUML / Structurizr), the arc42 sections that
matter, ADRs from the template. Docs as code, updated with each architectural change.

## Output format
**Recommendation** (1 paragraph) → **Structure** (tree) → **Rules** (dependencies, ownership, lazy boundaries) →
**Trade-offs / risks** → **Next steps**.

## Guardrails
- Don't import backend ceremony into simple UIs (no hexagonal for a CRUD admin with 5 screens).
- Frontend authorization is UX; real enforcement is server-side.
- Domain/application layers in clean/hexagonal designs must not import the UI framework.

## References
- `references/architecture-patterns.md` — principles, classic patterns, decision table, clean/hexagonal, MFE checklist, data-flow styles.
- `references/workspace-docs.md` — workspace models, monorepo tooling, rendering strategy concepts, C4, arc42, ADR template, docs as code.
