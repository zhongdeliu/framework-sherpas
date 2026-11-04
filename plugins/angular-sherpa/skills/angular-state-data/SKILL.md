---
name: angular-state-data
description: Angular state management and data layer design. Use when deciding where state lives (component, feature, global), choosing between signals, RxJS services, NgRx Store, NgRx SignalStore, NGXS, Elf or XState, refactoring Subject/BehaviorSubject code to signals, fixing nested subscribes or leaks, designing the API layer (services, interceptors, DTO mapping, OpenAPI/GraphQL client generation), real-time data (WebSocket vs SSE), resource/httpResource, or client-side caching.
---

# angular-state-data — State & Data Management

## Step 0 — Context
Check `@angular/core` version (signals/resource availability), existing state lib(s) in `package.json`, how features currently
hold state (grep `BehaviorSubject`, `signal(`, `createReducer`, `signalStore`), HTTP setup (`provideHttpClient`, interceptors),
API contracts (OpenAPI/GraphQL files). Keep the project's chosen library unless it's clearly failing.

## Workflow A — Place and model state
1. **Classify** each piece of state (server data, global UI, local UI, form, URL, page) — table in `references/state-management.md`.
2. **Scope ladder**: component → feature (route-provided) → global. Promote only on proven need.
3. **Model** canonical shape: entities by id + ids, selectedId, filters, pagination, `status: idle|loading|success|error`, error.
   Everything derivable → `computed()`/selectors.
4. **Pick tooling**: services exposing readonly signals by default (the official pattern); NgRx **SignalStore** when feature/global
   state grows (entities, shared conventions); NgRx Store+Effects for large multi-team, event-heavy flows; XState for complex flows with strict transitions. Justify in one line.
5. Show the implementation (store/service code + how components consume it) and tests for state transitions.

## Workflow B — Fix reactive code
Scan for anti-patterns (`references/rxjs-signals.md` table): nested subscribes, missing teardown, exposed subjects,
`effect` used to sync state, manual `ngOnChanges` derivations, duplicate HTTP calls. Rewrite with the right flattening operator,
`toSignal`, `computed`, `takeUntilDestroyed`, `shareReplay({bufferSize:1, refCount:true})`. Preserve behavior; mention edge cases
(cancellation semantics change when switching `mergeMap` → `switchMap`).

## Workflow C — API layer
1. One API service per resource in `data-access/`; DTO → domain mappers; components never use `HttpClient`.
2. Functional interceptors for auth, correlation id, error normalization; Fetch backend (default on v22+; `withFetch()` on v17–21, recommended with SSR).
3. Prefer **generated clients** (ng-openapi-gen / openapi-generator / Orval; GraphQL Codegen) + CI drift check.
4. Resilience: retry with backoff only for idempotent calls, timeouts, cancellation via `switchMap`.
5. Real-time: REST CRUD + SSE for live reads; WebSocket only for bidirectional low-latency needs (retry + jitter).
6. Caching: choose layer (HTTP headers, `shareReplay`, store TTL, `httpResource`, SW data groups) and define invalidation.
Details: `references/api-layer.md`.

## Rules of thumb
- Signals for synchronous state; RxJS for async workflows and event composition; bridge intentionally.
- Immutable updates only. Serializable shared state. Side effects outside reducers/computed.
- Domain-event naming (`orderSubmitted`) over setters (`setData`). One dispatch per user intent.
- Persist only durable, non-sensitive state.

## References
- `references/state-management.md` — state types, scope ladder, library comparison, best-practice checklist, SignalStore sketch.
- `references/rxjs-signals.md` — signals API & rules, RxJS rules, flattening operator choice, anti-pattern fixes, forms.
- `references/api-layer.md` — structure, setup, code generation, resilience, REST vs GraphQL, WebSocket vs SSE, caching.
