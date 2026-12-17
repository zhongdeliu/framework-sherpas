# Hosting, Infrastructure & Containers for Web Frontends

## Hosting models
| Model | Examples | When |
|---|---|---|
| **Static files + CDN** | S3 + CloudFront · Azure Static Web Apps · Firebase Hosting · GitHub Pages | CSR/SSG apps — simplest, cheapest default |
| **Serverless containers** | ECS Fargate · Azure Container Apps · Cloud Run | nginx-in-container or SSR without managing clusters |
| **Kubernetes** | EKS · AKS · GKE (Autopilot) · OpenShift | need fine-grained routing/rollouts/quotas or co-location with backend services |
Cloud model: public (default), private (compliance/residency), hybrid (CDN frontend public, backends private).

### Static hosting essentials
- SPA fallback: unknown routes → `index.html` with **200** (CloudFront custom error responses for 403/404,
  `staticwebapp.config.json` `navigationFallback`, Firebase `rewrites`).
- Caching: hashed assets `Cache-Control: public, max-age=31536000, immutable`; `index.html` (and
  service-worker files, runtime config) `no-cache`.
- TLS + custom domain; CDN invalidation of `index.html` as part of deploy; explicit cache keys/TTLs per content type.
- SRI for third-party CDN resources.

## Infrastructure components
Hosting · DNS (propagation, subdomain strategy, failover) · SPA routing rewrites · **reverse proxy** (TLS termination,
compression, caching, security headers, rate limits, `/api` routing → same-origin, WAF/bot filtering) ·
load balancer (health checks, rolling deploys) · CDN (edge cache, purge workflow).

## nginx for SPAs
```nginx
server {
  listen 8080;                                   # unprivileged port
  root /usr/share/nginx/html;
  index index.html;
  access_log /dev/stdout json; error_log /dev/stderr;

  location / { try_files $uri $uri/ /index.html; add_header Cache-Control "no-cache"; }
  location ~* \.(?:js|css|woff2|png|jpg|jpeg|gif|svg|ico|webp|avif)$ {
    expires 1y; add_header Cache-Control "public, immutable"; try_files $uri =404;
  }
  location = /health { access_log off; default_type application/json; return 200 '{"status":"UP"}'; }
  location = /metrics { access_log off; stub_status; allow 10.0.0.0/8; deny all; }   # scrape via nginx-prometheus-exporter
  # gzip/brotli, security headers: see the `security` and `performance` playbooks
}
```

## Dockerfile (multi-stage, non-root)
```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration production

FROM nginxinc/nginx-unprivileged:1.27-alpine
LABEL org.opencontainers.image.source="https://github.com/org/app"
COPY config/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html     # adjust to the framework's output dir
EXPOSE 8080
HEALTHCHECK CMD wget -qO- http://localhost:8080/health || exit 1
```
Runtime config: mount/generate `config.json` at container start (envsubst entrypoint) so **one image serves all environments**.

### Image best practices
Official/trusted bases from a private registry · pinned versions or digests (no `latest`) · small bases (alpine,
distroless) · rebuild often for patches · scan (Trivy, Snyk, Grype) · sign + verify (Cosign) · OCI labels ·
`.dockerignore` · multi-stage · layer order for caching · non-root, drop capabilities, no ports < 1024 ·
no secrets in layers · health checks · logs to stdout/stderr (JSON) · stateless + immutable · CPU/memory limits ·
hadolint in CI.

## Kubernetes / Helm
Deployment with `runAsNonRoot`, `seccompProfile: RuntimeDefault`, `allowPrivilegeEscalation: false`, `capabilities.drop: [ALL]`,
read-only root FS + `emptyDir` for nginx cache/run/tmp, resource requests/limits, liveness + readiness (+ startup) probes;
Service; Ingress (ingress-nginx + cert-manager TLS). Parameterize via `values.yaml`
(replicas, image repo/tag-by-digest, host, TLS, resources, HPA). `helm upgrade --install --wait`.
Quality: `helm lint`, KubeLinter, helm-unittest, `helm test` smoke. Policy-as-code (Kyverno/OPA): no `latest`, required limits/labels, no hostPath.

## Infrastructure as Code
Provisioning: Terraform / OpenTofu (HCL, plan/apply), Pulumi (general-purpose languages), Crossplane (K8s APIs),
CloudFormation, Bicep, Google Infrastructure Manager. Configuration management: Ansible (agentless, playbooks, Vault for
secrets), Chef, Puppet. Terraform hygiene: variables per env, remote state with locking, `terraform fmt`, TFLint, Checkov,
`terraform test`, plan reviewed in PR, Makefile wrappers.

## Twelve-Factor (frontend reading)
One codebase · explicit deps (lockfile) · **config outside the build** · backing services as attached resources (APIs, IdP) ·
**build → release → run** (bundle once, combine with env config at release) · stateless processes (nginx/SSR) · port binding ·
scale out · fast startup/graceful shutdown · dev/prod parity (Node version, images) · logs as stdout streams · admin tasks as one-offs.
Well-Architected frameworks (AWS/Azure/GCP pillars: operational excellence, security, reliability, performance, cost, sustainability) as review baseline.

## Cost / FinOps
Estimate before provisioning (provider calculators, **Infracost** on Terraform PRs). FinOps loop: inform → optimize → operate.
Tag everything to owners/products; budgets + anomaly alerts; showback/chargeback; rightsizing, TTLs for preview envs,
scale-to-zero, commitments/spot where fitting; minimize egress (CDN helps); shift cost decisions left; measure unit cost.
