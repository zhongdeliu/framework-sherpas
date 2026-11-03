# API Layer Architecture

## Organization
```
core/api/
  interceptors/  auth.interceptor.ts  error.interceptor.ts  loading.interceptor.ts
  models/        api-response.model.ts  pagination.model.ts
features/<x>/data-access/
  <x>-api.service.ts   # HTTP only, DTO ↔ domain mapping
  <x>.mapper.ts
```
Rules:
- One API service per domain/resource; components never touch `HttpClient`.
- Map DTOs to domain models at the boundary (adapter) — backend contract changes stay local.
- Cross-cutting concerns (auth header, correlation id, logging, error normalization, loading) in **functional interceptors**.
- Avoid duplicate requests: share (`shareReplay`) or cache (see caching below).
- Base URL from runtime config / `InjectionToken`, not hard-coded.

## Setup (standalone)
```ts
provideHttpClient(
  withInterceptors([authInterceptor, errorInterceptor]),
  // v17–21: add withFetch() (recommended with SSR). v22+: Fetch is the default (withFetch() deprecated);
  // use withXhr() only if you need upload progress events.
  withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }),
)
```

## Generate clients from contracts (don't hand-write)
| Contract | Generator | Notes |
|---|---|---|
| OpenAPI 3 | **ng-openapi-gen** | Angular-native HttpClient services + models |
| OpenAPI 2/3 | openapi-generator (`typescript-angular`) | very configurable, CLI/Maven/Docker |
| OpenAPI 3 | Orval | Angular HttpClient output + MSW/faker mocks |
| OpenAPI 3 | openapi-typescript (+ openapi-fetch) | types only, wrap in your own services |
| GraphQL | GraphQL Code Generator (`typescript`, `typescript-operations`, `typescript-apollo-angular`) | typed Apollo services |
| gRPC | protoc + protoc-gen-grpc-web | TS stubs |
Workflow: `"api:generate"` npm script; CI regenerates and **fails on diff** (spec drift detection).
Treat generated code as read-only; wrap it in thin domain services if you need mapping.

## Resilience
- `retry({ count: 3, delay: (err, i) => timer(2 ** i * 250) })` — exponential backoff, **idempotent requests only**
  (GET/PUT/DELETE; never blind-retry POST).
- `timeout()` for slow endpoints; cancel stale requests via `switchMap`.
- Normalize errors into a typed `ApiError` in the error interceptor.

## REST vs GraphQL
| Concern | REST | GraphQL |
|---|---|---|
| Fetching | fixed shapes, over/under-fetching | client selects exact fields |
| Caching | native HTTP caching (ETag, Cache-Control) | client cache (Apollo InMemoryCache) |
| Uploads | multipart native | workaround needed |
| Versioning | URL/header | schema evolution + deprecation |
| Real-time | separate WS/SSE | subscriptions built in |
| Errors | HTTP status codes | 200 + `errors[]` |
| Tooling / learning | mature / low | growing / moderate |
REST for simple CRUD consumed by many clients; GraphQL for complex nested data and real-time needs.
Apollo Angular: `provideApollo()`, `watchQuery` (reactive, cache-driven), `query` (one-shot), mutations with
`update` for cache writes, `graphql-ws` + split link for subscriptions.

## Real-time: WebSocket vs SSE
| Concern | WebSocket | SSE |
|---|---|---|
| Direction | full duplex | server → client (writes via HTTP) |
| API | `WebSocket` / RxJS `webSocket()` / Socket.IO | `EventSource` |
| Reconnect | manual (retry + backoff + **jitter**) | built-in |
| Infra | stateful, harder to scale | plain HTTP, proxy/CDN friendly |
| Fit | chat, collaboration, multiplayer | notifications, progress, dashboards, feeds |
Common combo: **REST for CRUD + SSE for live reads + HTTP writes**.
- RxJS `webSocket()` → `WebSocketSubject` with `multiplex()` for logical channels; wrap in a service exposing
  `messages$`, `send()`, `close()`; map messages to store actions or signals.
- Socket.IO when you need rooms, acks, long-polling fallback.
- SSE: wrap `EventSource` in an Observable (close on teardown), run `NgZone`-aware or zoneless-safe.

## Caching options
HTTP caching headers (server), `shareReplay` per session, interceptor-based cache with TTL keyed by URL,
store as cache (status + timestamp), `httpResource`/`resource` with params, service worker data groups for offline.
Invalidate on writes.
