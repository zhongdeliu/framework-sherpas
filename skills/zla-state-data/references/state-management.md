# State Management

## Classify the state first
| State type | Example | Home |
|---|---|---|
| Server data + request status | list of orders, loading/error | feature store / resource / global store |
| Global UI state | logged-in user, global search term | global store or root signal service |
| Local UI state | dropdown open, selected tab | component `signal()` |
| Form state | field values, dirty/touched, errors | Reactive Forms (or Signal Forms) — **not** the global store |
| URL state | route, query params, filters to share via link | Router (bind with `withComponentInputBinding`) |
| Page state | components interacting on one page | page-level service/store provided on the route/component |

## Scope ladder (narrowest that works)
1. **Component** — `signal`/`computed` when only a subtree needs it, no persistence or sync.
2. **Feature** — service with signals (or `BehaviorSubject`) or a small SignalStore, provided on the feature route.
3. **Global** — NgRx Store / SignalStore at root / NGXS when shared across distant features, needs predictable
   transitions, devtools, or heavy side-effect orchestration.
Promote only when two or more distant consumers need the same source of truth.

## Solution comparison
| Solution | Model | Strengths | Trade-offs | Pick when |
|---|---|---|---|---|
| Signal service (`signal` + `computed` + methods) | native signals | zero deps, simple | conventions drift at scale | small/medium features |
| RxJS observable data service (`BehaviorSubject` + `asObservable`) | streams | Redux-like benefits, light | boilerplate, drift | RxJS-heavy legacy code |
| **NgRx SignalStore** | signals, composable features (`withState`, `withComputed`, `withMethods`, `withHooks`, `withEntities`, `rxMethod`) | light, typed, NgRx ecosystem/devtools | extra dependency; team conventions needed | feature/global state that outgrows plain signal services |
| **NgRx Store + Effects** (+ entity, router-store) | Redux: actions → reducers → selectors; effects for I/O | strict, traceable, devtools/time-travel, scales with big teams | ceremony | large apps, complex cross-feature flows, many teams |
| NGXS | class + decorators, CQRS-like | less boilerplate, plugins | decorator-heavy | OO-leaning teams |
| Elf | RxJS-first small stores + plugins (entities, request status, pagination) | pragmatic, incremental | smaller community | medium apps, RxJS teams |
| MobX (mobx-angular) | mutable observable state | natural for OO devs | implicit flow, harder tracing | rarely in Angular |
| XState / @xstate/store-angular | finite state machines/statecharts | impossible states eliminated, visual tooling, testable | learning curve | wizards, auth flows, players, complex async flows |

## Best practices checklist
- Local by default; promote on proven need. Keep state close to usage.
- No global form state unless another feature truly needs in-progress values.
- **Single source of truth** per business fact; everything else derived via selectors/`computed`.
- Explicit canonical shape: `entities`, `ids`, `selectedId`, `filters`, `pagination`, `status`.
- Never store derivable values (totals, filtered lists, permissions) — compute them.
- Selectors / computed signals are the read API; memoize expensive ones.
- Unidirectional flow: UI → action/method → state update → selector → UI. No circular store deps.
- Normalize collections (by-id map + ids array); flat over nested.
- Immutable updates. With NgRx Store/devtools: keep state serializable (no `Date`/`Map`/class instances/observables/DOM refs).
- Store layer owns state shape; no blind `{...state, ...payload}` merges of arbitrary payloads.
- Request lifecycle as first-class state: `idle | loading | success | error` + error details.
- Gate transitions by current state (accept `loadSuccess` only from `loading`) — prevents race bugs.
- Side effects outside reducers/computed (effects, `rxMethod`, facades, services).
- Name updates as domain events (`orderSubmitted`) not setters (`setData`).
- One dispatch per user intent; batch related changes.
- Persist only durable state (preferences, draft ids); never sensitive data without a security model.
- Test reducers/updaters/selectors as pure functions; focused tests for effects.

## SignalStore sketch
```ts
export const OrdersStore = signalStore(
  withEntities<Order>(),
  withState({ status: 'idle' as RequestStatus, filter: '' }),
  withComputed(({ entities, filter }) => ({
    visible: computed(() => entities().filter(o => o.title.includes(filter()))),
  })),
  withMethods((store, api = inject(OrdersApi)) => ({
    load: rxMethod<void>(pipe(
      tap(() => patchState(store, { status: 'loading' })),
      switchMap(() => api.list().pipe(
        tapResponse({
          next: orders => patchState(store, setAllEntities(orders), { status: 'success' }),
          error: () => patchState(store, { status: 'error' }),
        }),
      )),
    )),
  })),
);
```
Provide at the feature route (`providers: [OrdersStore]`) or `{ providedIn: 'root' }` for global.
