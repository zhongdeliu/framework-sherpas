# Architecture Patterns — Angular Mapping

The framework-neutral pattern catalog, decision table and MFE checklist live in the `web-architecture` skill.
This file maps them onto Angular.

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
| Microservices | micro-frontends (Native/Module Federation, single-spa) |
Facade + Adapter + Strategy are the most useful GoF patterns in Angular.

## Defaults
Feature-based, standalone, lazy route per feature; layered internally only where complexity warrants. Modular = NgModule- or
lib-based (legacy NgModule apps, library-structured Nx monorepos).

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
Rules: feature public API via `index.ts`, no deep cross-feature imports, `loadChildren`/`loadComponent` per feature.
Enforce with `@nx/enforce-module-boundaries`, eslint-plugin-boundaries, or Sheriff.

### Clean / hexagonal in Angular
- `src/app/{domain,application,infrastructure,presentation}`; domain and application must not import Angular.
- Ports defined inward, implemented in infrastructure, bound via **DI tokens** (`InjectionToken` + `providers`).
- Outbound adapters = services using HttpClient/storage; inbound adapters = components/route handlers.
- DTO → domain mapping in infrastructure mappers; facades expose view state as signals.

### Micro-frontends in Angular
Native Federation for esbuild/application-builder builds, Module Federation for webpack builds, single-spa for
heterogeneous frameworks, Angular Elements (`createCustomElement`) for widget-style integration.
Share `@angular/*`, RxJS and the design system as strict singletons.

## Data flow in Angular
- Component-based: inputs down (`input()`), outputs up (`output()`), unidirectional.
- Reactive: RxJS streams + `async` pipe for async workflows and events.
- Signal-based: synchronous fine-grained reactivity; enables zoneless.
- **Signals for synchronous state, RxJS for asynchronous operations**, bridged via rxjs-interop (`toSignal`/`toObservable`).
- Event-driven at scale: NgRx actions/effects.
- Presentational components: inputs/outputs only, no services/store/router, OnPush.
