# Architecture Patterns for Angular

Terminology: **architecture** = high-level structure and relationships; **design** = module/class/function
decisions; **principles** guide decisions; **design patterns** solve problems inside components;
**architectural patterns** organize subsystems. Angular enforces some structure — architectural quality is still
the team's job. Avoid importing backend patterns that don't fit frontend concerns.

## Principles (quick reference)
KISS · DRY · YAGNI · SOLID (SRP, OCP, LSP, ISP, DIP) · Separation of Concerns · Encapsulation ·
Bounded Contexts (DDD: each context owns its language and data; maps nicely to feature/domain libs).

## Classic patterns ↔ Angular
| Pattern | Where it shows up in Angular |
|---|---|
| Layered / n-tier | presentation → domain → data layers in the SPA |
| Client-server | SPA ↔ API via HttpClient |
| Master-worker | Web Workers (`ng generate web-worker`) for CPU-heavy work |
| Pipe-filter | RxJS `pipe()` operators, template pipes |
| Broker | WebSocket/SSE client to a backend broker |
| Event bus | Subject-based service; NgRx actions/effects at scale |
| MVC → MVVM | template = View, component class = ViewModel, services/models = Model |
| MVP | container (presenter) + presentational (passive view) components |
| Microservices | micro-frontends (Module/Native Federation, single-spa) |
GoF categories: creational (Factory, Builder, Singleton…), structural (Adapter, Facade, Decorator, Proxy…),
behavioral (Strategy, Observer, Command, State, Mediator…). Facade + Adapter + Strategy are the most useful in Angular.

## Angular-based architectures — decision table
| Architecture | Core idea | Choose when | Cost |
|---|---|---|---|
| **Feature-based** | slice by business capability; each feature owns UI, state, services, models, routes | default for almost every app | low |
| **Layered (presentation/domain/data)** | separate UI, business rules, I/O | medium apps; apply *inside* features when they grow | low–medium |
| **Clean** | domain + application (use cases, ports) framework-free; infra + presentation at edges; deps point inward | long-lived, rule-heavy domains; backend contract volatility | medium–high |
| **Hexagonal (ports & adapters)** | core with inbound/outbound ports; adapters implement them | need to swap infra (REST↔GraphQL↔mock), test core without Angular | medium–high |
| **Modular (NgModule or lib-based)** | self-contained modules with public API, lazy-loadable | legacy NgModule apps; library-structured monorepos | low–medium |
| **Micro-frontends** | shell composes independently deployed remotes at runtime | several teams need independent release cycles, or incremental legacy migration | high (ops, testing, shared deps, UX governance) |

**Recommended progression:** feature-based → layered inside complex features → clean/hexagonal for the
truly complex domains → micro-frontends only where independent delivery is a proven need
("start with a modular monolith").

### Feature-based layout
```
src/app/
  core/        # singletons: auth, interceptors, error handler, app config
  shared/      # reusable UI + utils, no business logic, no feature imports
  features/
    orders/
      pages/  components/  data-access/ (api services, store)  models/  orders.routes.ts
  app.routes.ts  app.config.ts
```
Rules: high cohesion, low coupling, each feature exposes a small public API (`index.ts`), no deep imports
across features, routes lazy-loaded per feature. Enforce with lint (`@nx/enforce-module-boundaries`,
eslint-plugin-boundaries, or Sheriff).

### Clean architecture layout
```
src/app/
  domain/          # entities, value objects, rules — pure TS, no Angular imports
  application/     # use cases, facades, ports (repository/gateway interfaces)
  infrastructure/  # HttpClient adapters, storage adapters, DTO mappers
  presentation/    # pages, components, routing
```
Practices: ports defined inward, implemented in infrastructure, bound via DI tokens; map DTO → domain in
infrastructure mappers (backend contracts don't leak); components thin, facades expose view state;
test by layer (fast unit for domain/use cases, adapter tests, component integration tests).

### Hexagonal specifics
Inbound ports = use cases (what the app can do); outbound ports = repositories/gateways (what it needs).
Inbound adapters = components/route handlers; outbound adapters = services using HttpClient/storage.

### Micro-frontend checklist
- Remotes map to business capabilities, not technical layers.
- Shared dependency strategy for Angular/RxJS/design system (singleton, strict versions) — avoid duplicates and conflicts.
- Contract-first: versioned route contracts, events, cross-app APIs.
- Shell resilience: fallback UI + error boundary when a remote fails to load.
- One design system for consistent UX.
- Plan observability and cross-app E2E tests up front.
- Tech: Native Federation (esbuild-based Angular builds), Module Federation (webpack), single-spa
  (heterogeneous frameworks), Angular Elements / web components for widget-style integration.
```
apps/ shell/ mfe-auth/ mfe-orders/ mfe-billing/   libs/ shared-ui/ shared-contracts/
```

## Data-flow architectures
| Style | Essence | Use |
|---|---|---|
| Reactive (RxJS) | push-based streams, declarative composition, async pipe | async workflows, events |
| Component-based | tree of components; data down via inputs, events up via outputs (unidirectional) | always |
| Event-driven | producers/consumers decoupled via bus/actions | real-time, cross-feature reactions, domain events; overkill for linear CRUD |
| Signal-based | sync pull-based fine-grained reactivity; enables zoneless | component/app state |
Emerging best practice: **signals for synchronous state, RxJS for asynchronous operations**, bridged via rxjs-interop.

### Container vs presentational
- Container (smart): injects services/store, fetches, dispatches, routes; minimal template.
- Presentational (dumb): inputs in, outputs out; no services/store/router; OnPush; easy to test and reuse.
