---
name: angular-architect
description: Design or evaluate the architecture of Angular applications. Use when deciding folder/feature structure, choosing between feature-based, layered, clean, hexagonal, modular or micro-frontend architectures, planning monorepo vs multi-repo (Nx), setting module/feature boundaries, choosing CSR/SSR/SSG/@defer/incremental hydration per route, designing cross-cutting concerns (auth, error handling, i18n, DI scopes), or writing architecture docs (ADR, C4, arc42).
---

# angular-architect — Angular Architecture

Goal: the simplest architecture that fits the team, domain and delivery constraints — and a clear path to evolve it.

## Step 0 — Context
Read `package.json` (Angular version, Nx?, state lib), `angular.json`/`nx.json`, `src/app` tree (2–3 levels), `app.config.ts` /
`AppModule`, `app.routes.ts`. Ask (or infer) the drivers: team count/size, release independence, domain complexity,
SEO/public vs internal app, expected lifetime. Existing structure wins unless it causes real pain — propose evolutionary steps.

## Workflows

### A. Design a new app/feature structure
1. Identify business capabilities → features (bounded contexts). Name them in the domain's language.
2. Pick the architecture with the decision table in `web-architecture`, mapped to Angular in `references/angular-architecture.md`. Default: **feature-based,
   standalone, lazy route per feature**, layered internally (`pages/ components/ data-access/ models/`) only where complexity warrants.
3. Define boundaries: `core/` (singletons, interceptors, error handler), `shared/` (dumb UI + utils, no feature deps),
   feature public API via `index.ts`; propose lint enforcement (Nx module boundaries / Sheriff / eslint-plugin-boundaries).
4. Decide state placement and API layer (summarize; deep dive → angular-state-data).
5. Decide rendering per route (`references/rendering-workspace.md`).
6. Cross-cutting: DI scopes, auth layers, error handling, i18n, a11y (`references/cross-cutting-concerns.md`).
7. Deliver: folder tree, route map, dependency rules, and an ADR for each significant choice.

### B. Evaluate an existing architecture
1. Map the actual structure and dependency direction (imports across features, shared → feature leaks, circular deps:
   `npx madge --circular --extensions ts src/` if available).
2. Compare against the principles (SoC, SRP, DIP, bounded contexts) and the chosen pattern's rules.
3. Report: strengths, violations with file evidence, risk, and an **incremental** migration path (strangler, one feature at a time).

### C. Workspace / scaling decision (monorepo, multi-repo, micro-frontends)
Use the workspace table in `web-architecture`; require a concrete driver (independent release trains, team autonomy, legacy migration) before
recommending MFEs. If MFE: Native Federation for esbuild builds, shared-dependency strategy, contracts, shell resilience, one design system.

### D. Architecture documentation
Produce Markdown in `docs/architecture/` and `docs/adr/`: C4 context/container/component diagrams as Mermaid or C4-PlantUML,
arc42 skeleton sections that matter, ADRs using the `web-architecture` templates. Keep docs-as-code.

## Output format
- **Recommendation** (1 paragraph) → **Structure** (tree) → **Rules** (bullets: dependencies, ownership, lazy boundaries) →
  **Trade-offs / risks** → **Next steps**. ADRs as separate files when asked to write them.

## Guardrails
- Don't import backend ceremony into simple UIs (no hexagonal for a CRUD admin with 5 screens).
- Frontend authorization is UX; real enforcement is server-side — say so in any auth design.
- Domain/application layers in clean/hexagonal designs must not import Angular.

## Hand-offs
Principles, the pattern decision table, MFE checklist, workspace models and C4/arc42/ADR templates → `web-architecture`.
If it isn't installed, apply general architecture practice.

## References
- `references/angular-architecture.md` — pattern ↔ Angular mapping, feature/clean layouts, DI-bound ports, Angular MFE tech, Angular data flow.
- `references/rendering-workspace.md` — Nx for Angular, CSR/SSR/SSG/`@defer`/incremental hydration, SSR rules, CSR optimization.
- `references/cross-cutting-concerns.md` — DI, routing, auth, error handling, i18n, a11y, animations, analytics, SEO, PWA, WebMCP, CDK, Angular Elements.
