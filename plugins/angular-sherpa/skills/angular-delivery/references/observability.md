# Observability & Monitoring for Angular Platforms

Monitoring = are predefined signals healthy? Observability = can we explain *why* from logs, metrics, traces?
Build it in from the start. **OpenTelemetry** as the vendor-neutral standard for all three pillars.

## Logging
Client-side (runtime exceptions, failed HTTP, routing errors, flag issues) **and** server-side (nginx, SSR, CDN, platform).
- Structured JSON; context: env, service, version, route, trace/correlation id, session id, severity.
- No secrets, tokens or personal data in logs.
- stdout/stderr in containers → central store (Loki, Elasticsearch, CloudWatch, Azure Monitor, Cloud Logging).
- Frontend errors → Sentry / Datadog RUM / App Insights via custom `ErrorHandler`; upload source maps there (not to prod).
- nginx `log_format json escape=json '{ "time":"$time_iso8601","status":$status,"request":"$request","request_time":$request_time,"trace":"$http_traceparent" }'`.

## Metrics
- Frontend/UX: Core Web Vitals (web-vitals lib → RUM), JS error rate, API latency from the client, route timings.
- Delivery: request rate, 4xx/5xx, latency p50/p95/p99, cache hit ratio, bytes, active connections, upstream time.
- Platform: CPU/memory, restarts, probe failures, saturation.
- Start with **RED** (Rate, Errors, Duration) per service + a few resource and UX metrics; avoid instrumenting everything.
- Prometheus scrape (nginx `stub_status` + nginx-prometheus-exporter, or lua module for custom edge metrics); or managed cloud monitoring.

## Tracing
- Minimum: correlation id per request via functional interceptor (`X-Correlation-Id` / W3C `traceparent`), join key for logs.
- Full: OpenTelemetry web SDK (document load, fetch/XHR instrumentation, user interactions) → collector → Jaeger / Tempo /
  X-Ray / App Insights / Cloud Trace. Propagate context through gateways and async boundaries; sample (keep errors/slow).
```ts
export const correlationInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { 'X-Correlation-Id': crypto.randomUUID() } }));
```
(Only attach to your own API origins — don't leak headers to third parties.)

## Health checks
`/live` shallow (process up), `/ready` dependency-aware (can serve), startup probe for slow init. Tune intervals/timeouts;
treat probe failures as signals. Docker `HEALTHCHECK`, K8s probes, Blackbox exporter / uptime checks externally.

## Alerts
Signal + condition + window → routed by severity/ownership with escalation. User-impact first (error rate, latency,
availability), then saturation, restarts, cert expiry, CDN origin errors, traffic drops. Payload includes service, env,
value, threshold, dashboard + runbook links. Prometheus rules → Alertmanager (group, dedupe, silence, route) or cloud alarms.
```yaml
- alert: HighErrorRate
  expr: sum(rate(nginx_http_requests_total{status=~"5.."}[5m])) / sum(rate(nginx_http_requests_total[5m])) > 0.02
  for: 10m
  labels: { severity: critical }
  annotations: { summary: "5xx > 2% for 10m on {{ $labels.service }}", runbook: "https://…" }
```

## Dashboards
Grafana (or cloud dashboards): start with SLIs (availability, latency, errors, traffic) + Core Web Vitals + API latency +
container health; consistent labels/variables per env; links to logs/traces/runbooks; dashboards as code.

## Practices checklist
Scope + asset risk classification · prioritized critical services/alerts · log aggregation · RED · **SLIs/SLOs/error budgets**
for critical journeys · uptime + **synthetic monitoring** (login, checkout from multiple regions) · APM · correlate via shared ids ·
actionable logs only · naming/label standards · retention, privacy (redaction), sampling policies · runbooks + escalation ·
measure alert quality (false positives, flapping) · monitor the monitoring · review thresholds · test alert paths ·
post-incident reviews feeding tests and telemetry · document the setup.
