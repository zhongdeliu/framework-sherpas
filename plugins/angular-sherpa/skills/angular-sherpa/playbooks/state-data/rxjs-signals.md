# RxJS & Signals

## Mental model
- **OOP for structure** (classes, DI, boundaries), **FP for behavior** (pure functions, immutable updates,
  declarative composition). Not either/or.
- **Signals**: synchronous, always have a current value, fine-grained change tracking. For local/feature
  state and derived view models.
- **Observables**: zero..n values over time, cancellation, rich operators. For HTTP pipelines, events,
  websockets, router events, orchestration.
- **Promises**: one-off async results where stream semantics add nothing.

| Capability | Signal | Observable | Promise |
|---|---|---|---|
| Values | always one current value | 0..n over time | exactly one |
| Read | `count()` | `subscribe` / `async` / `toSignal` | `await` |
| Derive | `computed()` | operators | `then` |
| Cancel | n/a | unsubscribe / `switchMap` | AbortController |
| Best for | UI/feature state | async workflows | single async call |

## Signals API
- `signal<T>(init)` writable source of truth; `.set()`, `.update(fn)`; expose `asReadonly()`.
- `computed(() => …)` memoized derivation, recomputes only when tracked deps change. Pure + cheap.
- `effect(() => …)` side effects only (logging, persistence, analytics, imperative APIs). Created in an
  injection context. Don't use it to write other signals (use `computed` or `linkedSignal`).
- `linkedSignal()` writable state that resets when a source changes (e.g. selected item reset when list changes).
- `untracked()` to read without creating a dependency.
- `input()`, `input.required()`, `output()`, `model()` signal-based component APIs; `viewChild()`, `contentChildren()` signal queries.
- `resource()` / `rxResource()` / `httpResource()` (version-dependent, check status in the project's Angular version):
  async data → signal state with `value()`, `isLoading()`, `error()`, auto-reload on param signal change.
- Interop (`@angular/core/rxjs-interop`): `toSignal(obs$, { initialValue })`, `toObservable(sig)`,
  `takeUntilDestroyed()`, `outputFromObservable()`.

### Signal rules
1. Derived state → `computed()`. Never synchronize two writable signals manually.
2. Immutable updates: `items.update(xs => [...xs, x])`. Mutating in place does not notify.
3. Few, focused effects close to the feature.
4. Keep heavy computation out of `computed()`; split or move to a service.
5. Test as state transitions: change source → assert derived values / side effects.

## RxJS rules
1. **No nested subscribes.** Pick the flattening operator by semantics:
   | Operator | Semantics | Typical use |
   |---|---|---|
   | `switchMap` | cancel previous | search, typeahead, route param → load |
   | `concatMap` | queue in order | ordered saves/writes |
   | `mergeMap` | parallel | independent parallel requests |
   | `exhaustMap` | ignore while busy | submit/login button, refresh |
2. Prefer `async` pipe / `toSignal` over subscribe-and-assign.
3. Every manual subscribe has teardown: `takeUntilDestroyed(this.destroyRef)`, `take(1)`, `first()`.
4. Subjects private, expose `asObservable()`. Don't overuse subjects — signals cover most local state.
5. Share cold streams consumed more than once: `shareReplay({ bufferSize: 1, refCount: true })`.
6. Handle errors: `catchError(() => of(fallback))` inside the inner stream of a flattening operator so
   the outer stream survives; `retry({ count, delay })` only for idempotent requests.
7. Pure operators, side effects in `tap`. One operator per line, extract named streams/private methods when long.
8. Search pattern: `debounceTime(300) → distinctUntilChanged() → switchMap(q => api(q).pipe(catchError(...)))`.
9. Use marble tests for non-trivial streams (see testing playbook).
10. Lint with eslint-plugin-rxjs(-x): no-nested-subscribe, no-ignored-subscription, no-unsafe-takeuntil.

## Anti-pattern → fix
| Smell | Fix |
|---|---|
| `route.params.subscribe(p => svc.get(p.id).subscribe(u => this.user = u))` | `user = toSignal(route.paramMap.pipe(map(p => p.get('id')!), switchMap(id => svc.get(id))))` |
| `ngOnChanges` recomputing fields from inputs | `computed()` over signal inputs |
| `BehaviorSubject` only for local component flag | `signal()` |
| `effect(() => this.total.set(a() + b()))` | `total = computed(() => a() + b())` |
| `subscribe` in constructor without teardown | `takeUntilDestroyed()` or `toSignal` |
| Multiple `| async` on same HTTP stream | `shareReplay` or single `@let`/`toSignal` |

## Effects — last resort
Prefer `computed()`/`linkedSignal()` for derivations and `resource()` for async state. Use `effect()` only to push
signal state into non-signal APIs (logging, storage, analytics, imperative widgets); DOM reads/writes belong in
`afterRenderEffect()` / `afterNextRender()`. Never use effects to copy one signal into another.

## Forms
- Signal Forms (`@angular/forms/signals`): official recommendation for new forms on v22+ (stable); experimental on v21.
- Reactive typed forms: default for complex/dynamic/validated forms without Signal Forms; typed by default (v14+), `nonNullable` builders.
- Template-driven: simple, static forms (`ngModel`).
- Custom controls: `ControlValueAccessor` (writeValue, registerOnChange, registerOnTouched, setDisabledState).
