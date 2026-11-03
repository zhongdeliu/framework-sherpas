# Performance Testing, Profiling & Monitoring

## Test levels
| Level | What | Tool |
|---|---|---|
| PR | Lighthouse on critical routes, route/bundle budgets; fail only on meaningful regressions; separate mobile/desktop thresholds | Lighthouse CI, Angular budgets |
| Nightly / pre-release | scripted journeys, realistic network/geo, repeat views, trace analysis, backend load, cache effectiveness | WebPageTest, k6 (+ k6/browser), Playwright traces |
| Production | RUM (CWV p75), APM, API p95/p99, error rate, alerts on regression | web-vitals → RUM backend, Sentry/Datadog/App Insights, Grafana |
Lab = regression detection; field = truth.

## Lighthouse CI
```json
{ "ci": {
  "collect": { "numberOfRuns": 3, "url": ["https://preview.example.com/", "https://preview.example.com/orders"] },
  "assert": { "assertions": {
    "categories:performance": ["error", { "minScore": 0.9 }],
    "categories:accessibility": ["error", { "minScore": 0.9 }],
    "largest-contentful-paint": ["warn", { "maxNumericValue": 2500 }],
    "total-blocking-time": ["warn", { "maxNumericValue": 200 }],
    "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }]
  } },
  "upload": { "target": "lhci", "serverBaseUrl": "https://lhci.example.com", "token": "${LHCI_UPLOAD_TOKEN}" }
} }
```
`npx lhci autorun`. LHCI server keeps history per branch/commit (persistent storage, behind SSO). Run audits against a production
build (container via Testcontainers works well); keep the audit agent on a different machine than the app for stable numbers.

## WebPageTest
Synthetic with location + connectivity profiles (`Dulles:Chrome`, `4G`), filmstrips, waterfalls, repeat-view; assert LCP, TTFB,
Speed Index budgets. Needs a reachable URL (preview/staging) or private agents.

## k6
HTTP-level load for SSR routes and APIs: `http_req_duration` p95, `http_req_waiting` (TTFB) p95, `http_req_failed` rate;
`--summary-export` JSON asserted in CI. Also load/stress/spike/soak tests; k6/browser for browser metrics.

## Testing best practices
Objectives first (response time, throughput, concurrency, error rate, resources) · automate in CI/CD · realistic journeys and data
volumes · production-like env · baselines · load/stress/spike/soak/scalability · end-to-end layers (browser, CDN, LB, app, DB, cache,
third parties) · percentiles not averages · test APIs separately · cold vs warm cache · graceful degradation under load
(rate limits, circuit breakers) · version scenarios and results · retest after changes.

## Profiling workflow (Angular)
1. Reproduce one slow interaction **in a production build** (dev mode adds checks).
2. Chrome DevTools **Performance** panel (+ Performance Insights): record, find long tasks > 50 ms, LCP breakdown, layout shifts, render-blocking.
3. Angular DevTools: **Profiler** (CD cycles, costly components), **Components** (state, signals, inputs), **Injector Tree**
   (duplicate service instances, provider scope), **Router Tree** (lazy boundaries, guard/resolver waterfalls).
4. Map hotspot → code path (template expression, list rendering, derived state, handler, third-party, resolver).
5. Apply **one** targeted fix → re-profile under identical conditions (CPU 4–6× + network throttling).
Other panels: Network (waterfalls, caching, compression), Rendering (paint flashing, layout shift regions, FPS), Coverage (unused JS/CSS),
Memory (heap snapshots: detached nodes, retained subscriptions), Application (SW, Cache Storage, IndexedDB), Recorder (repeatable journeys),
Layers/Paint profiler.

## Node.js (SSR server) profiling
Watch p50/p95/p99, RPS, error rate, **event-loop delay/utilization**, CPU, GC pauses, heap growth, open handles.
`node --inspect` + Chrome DevTools flame charts, heap snapshots/allocation timelines; load with autocannon/k6/Artillery/wrk;
Clinic.js (Doctor, Flame, Bubbleprof). Production: OpenTelemetry → Prometheus → Grafana alerts.
