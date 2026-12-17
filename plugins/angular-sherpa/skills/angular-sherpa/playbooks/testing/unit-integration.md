# Unit & Integration Tests

## Test doubles
Dummy (fills params) · Fake (working shortcut impl, e.g. in-memory repo) · Stub (canned answers) ·
Spy (stub + records calls) · Mock (pre-programmed expectations). In practice: **stub side effects, spy on interactions**.

## Isolated tests (services, pipes, pure functions, component classes)
```ts
describe('ViewHeaderComponent', () => {
  it('copies to clipboard on click', () => {
    const shared = { copyToClipboard: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: SharedService, useValue: shared }] });
    const cmp = TestBed.runInInjectionContext(() => new ViewHeaderComponent()); // inject()-based class
    cmp.onClick();
    expect(shared.copyToClipboard).toHaveBeenCalledOnce();
  });
});
```
Constructor-injected classes can be `new`-ed directly with mocks. `inject()`-based classes need an injection
context (`TestBed.runInInjectionContext` or `TestBed.inject`).

## Shallow tests (template, children mocked)
```ts
await TestBed.configureTestingModule({
  imports: [ViewHeaderComponent],
  providers: [{ provide: SharedService, useValue: { copyToClipboard: vi.fn() } }],
})
  .overrideComponent(ViewHeaderComponent, {
    remove: { imports: [ButtonComponent] },
    add: { imports: [MockComponent(ButtonComponent)] },
  })
  .compileComponents();
```
(NgModule-era: `declarations: [Cmp, MockComponent(Child)]`.) Use **ng-mocks** instead of `NO_ERRORS_SCHEMA` /
`CUSTOM_ELEMENTS_SCHEMA` — schemas hide typos and missing inputs. Reduce boilerplate with factory helpers,
`MockBuilder`, Spectator or Angular Testing Library. Prefer **component harnesses** (CDK testing) for Material/CDK components.

## Integration tests
Real child components, router, store or effects together; still mock HTTP:
`provideHttpClient(), provideHttpClientTesting()` + `HttpTestingController.expectOne(...).flush(data)` then `verify()`.
Router: `provideRouter(routes)` + `RouterTestingHarness`. Shallow tests drive design; integration tests verify correctness.
Complex multi-step interactions belong in functional tests.

## Signals & modern components
- Set signal inputs via `fixture.componentRef.setInput('name', value)`; then `fixture.detectChanges()` / `await fixture.whenStable()`.
- Assert state transitions: change source signal → assert `computed` values and side effects.
- Zoneless: TestBed is zoneless by default on v21+ (on v20 add `provideZonelessChangeDetection()`); rely on `await fixture.whenStable()`
  instead of `fakeAsync` where possible.

## Async
| Need | Tool |
|---|---|
| timers | `vi.useFakeTimers()` / `jest.useFakeTimers()` + `advanceTimersByTime`; restore in `afterEach` |
| Angular zone async | `fakeAsync` + `tick()` / `flush()` / `flushMicrotasks()` (zone-based apps only); `waitForAsync` for real XHR |
| Promises | `async/await` in the test |
| RxJS timing | `TestScheduler.run(({ cold, hot, expectObservable, expectSubscriptions }) => …)` |
| Dates | fake system time (`vi.setSystemTime`) |

## Marble tests
Syntax: `-` frame · `|` complete · `#` error · `a-z` value · `()` same frame group · `^` subscription start (hot) ·
`!` unsubscription · time progression `100ms`.
```ts
scheduler.run(({ cold, expectObservable }) => {
  const source = cold('a-b-c|', { a: 1, b: 2, c: 3 });
  expectObservable(source.pipe(map(x => x * 2))).toBe('a-b-c|', { a: 2, b: 4, c: 6 });
});
```
Use for debounce/switchMap/retry/race logic. Libraries: rxjs-marbles, jest-marbles (thin wrappers over `rxjs/testing`).

## Snapshot tests
Fragile for templates (teams start blindly updating them). Use for stable outputs: JSON payloads, config, large objects.

## Best practices (review checklist)
Structure & naming
- AAA (Arrange-Act-Assert) or Given-When-Then; no explicit section comments needed.
- Group with `describe` by unit and scenario where it helps; names read as sentences with assertive verbs
  ("returns 0 for empty cart", not "should work").
- One concern per test; "and"/"or" in a name is a smell.
FIRST: Fast, Isolated, Repeatable, Self-validating, Timely.
Do
- Regression test reproducing every bug before fixing it.
- Mock dates, timers, external services and shared state; create test data per test (factories, Faker).
- Test public behavior, not implementation/private members.
- Cover edge cases; property-based tests (fast-check) for input-heavy logic.
- `beforeEach`/`afterEach` over `beforeAll`/`afterAll` (state leaks).
- Precise matchers: `toBe` for primitives, `toEqual` for structures, `toThrow(TypeOrMsg)` for errors.
- Parallelize; keep CI-like checks runnable locally; debug in IDE (Vitest/Jest extensions) or `node --inspect-brk`.
Don't
- Skip/comment out tests (`xit`, `.skip`) — fix or delete; lint `no-disabled-tests`, `no-focused-tests`.
- Logic (loops, ifs, switches) in tests. Try/catch around assertions.
- `toBeTruthy`/`toBeFalsy` for exact values.
- Test framework/library internals or thin config wrappers.
- Mock everything — real simple collaborators are fine.
- Reuse production helpers to compute expected values; hard-code expectations.
- Empty "should create" specs as the only test.
- Static access/global singletons that hide dependencies.
