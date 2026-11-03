# Workspace Architecture, Rendering Strategies, Architecture Documentation

## Workspace models
| Model | Fits | Trade-offs |
|---|---|---|
| **Standalone repo** (one app + internal libs) | single team or tightly coordinated teams, features released together, high reuse | simplest; enforce boundaries (`core/ shared/ features/ libs/`) |
| **Monorepo** (many apps/libs, one repo) | shared refactoring, unified standards and dependency versions, atomic cross-project commits | repo size, CI discipline (affected-only builds), ownership boundaries needed |
| **Multi-repo** | operationally independent teams, separate permissions/release governance | cross-repo change overhead, library versioning, low visibility |
Default: start standalone; move to monorepo-at-scale / multi-repo / MFE only when a concrete organizational or
delivery constraint justifies it.

Monorepo tooling: workspaces (npm/Yarn/pnpm) as foundation; orchestration with **Nx** (Angular generators,
project graph, affected tasks, local/remote cache, module-boundary lint) — usual Angular choice; Turborepo
(task cache/parallelism), Lerna (versioning/publishing), Rush (large enterprise policies).

## Rendering strategies
| Strategy | How | Best for | Watch out |
|---|---|---|---|
| **CSR** | shell + JS, renders in browser | private/highly interactive apps (dashboards, back-office) | slower first paint on weak devices, SEO, JS dependency |
| **SSR** (`@angular/ssr`) + hydration | HTML per request, client hydrates | public, request-specific, SEO/LCP-sensitive pages | server load (cache via CDN/reverse proxy), browser-only APIs |
| **SSG / prerender** | HTML at build time | marketing, docs, landing pages, high-traffic stable routes | build time for many routes, freshness tied to rebuilds, no per-request personalization |
| **Deferrable views** (`@defer`) | lazy chunk per template block, triggers: `on idle/viewport/interaction/hover/timer/immediate`, `when cond`, `prefetch on …` | heavy non-critical UI (charts, editors, maps, below-the-fold) | never defer above-the-fold/LCP content; lightweight stable placeholders |
| **Incremental hydration** (`hydrate on …`) | hydrate SSR islands in stages | large trees, mixed criticality, mobile-heavy traffic | introduce after SSR + hydration are stable |
Hybrid is normal: per-route `RenderMode.Prerender | Server | Client` via server routes config.

### SSR design rules
- Guard browser APIs (`window`, `document`, `localStorage`, `navigator`) with `isPlatformBrowser`,
  `afterNextRender`, or environment-safe abstraction services (`InjectionToken` for `WINDOW`/storage).
- `provideClientHydration(withEventReplay(), withIncrementalHydration())` on v19–21; on v22+ incremental hydration (and event
  replay) are on by default — opt out with `withNoIncrementalHydration()`.
- Avoid duplicate fetches: HttpClient transfer cache (default with hydration) / `TransferState`.
- Fetch backend for HttpClient on the server (default on v22+; `withFetch()` on v17–21).
- No direct DOM manipulation (breaks hydration: NG0500-series errors); `ngSkipHydration` only as a temporary escape.
- AnalogJS as a meta-framework alternative (file routing, API routes, Vite).

### CSR optimization
Route-level lazy loading, `@defer`, service worker + HTTP caching headers, preloading strategy, budgets.

## Architecture documentation
### C4 model
1. **System context** — system as one box, users, external systems.
2. **Container** — SPA, BFF/API, DBs, queues, IdP, CDN (separately deployable units).
3. **Component** — inside the SPA: features/domains, core, shared, state, API layer.
4. **Code** — usually generated (IDE, Compodoc), rarely hand-drawn.
Tools: Structurizr DSL, C4-PlantUML, Mermaid C4, draw.io/Miro.

### arc42 (12 sections)
1 Introduction & goals · 2 Constraints · 3 Context & scope · 4 Solution strategy · 5 Building block view ·
6 Runtime view · 7 Deployment view · 8 Cross-cutting concepts · 9 Architecture decisions (→ ADRs) ·
10 Quality requirements (quality scenarios) · 11 Risks & technical debt · 12 Glossary.

### ADR template
```markdown
# ADR-NNN: <decision title>
- Status: Proposed | Accepted | Deprecated | Superseded by ADR-MMM
- Date: YYYY-MM-DD
- Deciders: <names/roles>
## Context
<forces, constraints, problem; alternatives considered>
## Decision
<chosen option and why>
## Consequences
<positive, negative, follow-ups>
## Related
<ADRs, PRs, issues>
```
Store in `docs/adr/`, index with adr-log/adr-tools, review before implementation, cross-link PRs.

### Documentation as code
Each architectural change updates **structure** (views/boundaries), **decisions** (ADRs) and **operations**
(deployment, observability, security). `docs/architecture/` Markdown, `docs/adr/`, TSDoc on public APIs,
Compodoc + Docusaurus/MkDocs published from CI; diagrams as code (Mermaid, PlantUML/C4-PlantUML, Structurizr).
