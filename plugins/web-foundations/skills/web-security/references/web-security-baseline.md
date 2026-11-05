# Web Security Baseline (OWASP-mapped)

Security is a continuous practice: design requirements early → verify in review/tests → enforce in CI/CD →
validate in production (logs, alerts, assessments). Vocabulary: OWASP Top 10, **ASVS** (verification levels),
Cheat Sheet Series, API Security Top 10, MDN, web.dev.

## OWASP Top 10:2025 → frontend-relevant controls
| Category | What to check in web frontends |
|---|---|
| A01 Broken Access Control | server-side authz incl. object-level; guards only UX; no hidden-but-callable admin APIs; open redirects |
| A02 Security Misconfiguration | CSP/HSTS/headers, CORS, exposed source maps, debug/admin endpoints, container defaults, CDN/proxy rules |
| A03 Software Supply Chain Failures | lockfile, audit, Dependabot/Renovate, SBOM, provenance, scoped registries (dependency confusion, typosquatting), pinned CI actions, postinstall review |
| A04 Cryptographic Failures | TLS everywhere, no secrets in bundles, Web Crypto only for client-side needs, no home-made crypto |
| A05 Injection | XSS sinks (`innerHTML`-style DOM APIs, framework sanitizer bypasses, raw-HTML directives), template injection, URL injection |
| A06 Insecure Design | threat model trust boundaries (browser, BFF, APIs, workers, postMessage, third-party scripts) |
| A07 Authentication Failures | OIDC + PKCE, token storage, session timeouts, MFA/WebAuthn for privileged users |
| A08 Software/Data Integrity Failures | SRI, signed artifacts/images, CI integrity, service-worker update integrity, SSR state-transfer integrity |
| A09 Security Logging & Alerting Failures | security events logged centrally, no tokens/PII in logs, alerting wired |
| A10 Mishandling of Exceptional Conditions | global error handler, no stack traces/internal details shown to users, fail-closed behavior on authz errors |

## Best practices (checklist)
Identity & access
- MFA (phishing-resistant FIDO2/WebAuthn) for admins; strong password policy server-side (Argon2id/bcrypt/scrypt).
- Least privilege for users, service accounts, runtime identities; RBAC → ABAC when context matters; **authz server-side**.
- OAuth 2.0/2.1 + OIDC with scoped tokens; validate issuer, audience, signature, expiry on every endpoint.
- Secure sessions: short-lived ids/tokens, regenerate on login, revoke on logout/suspicion, idle + absolute timeout.
- Cookies: `Secure; HttpOnly; SameSite=Lax|Strict`, narrow domain/path.
Data & transport
- HTTPS everywhere + HSTS; retire weak ciphers/protocols.
- Encrypt sensitive data in transit/at rest; classify data first; KMS/HSM key management with rotation.
- Secrets in secret managers, injected at runtime; repo + output secret scanning; short-lived credentials.
Input/output
- Treat all input as untrusted; allowlist + schema validation at API boundaries; contextual output encoding.
- XSS: framework-safe rendering, sanitize untrusted HTML, CSP + Trusted Types.
- CSRF: tokens / double-submit, SameSite, origin checks on state-changing endpoints.
- Safe deserialization; secure uploads (type/size/magic bytes, malware scan, isolated storage/domain).
Edge & API
- Rate limiting (IP/user/token, stricter on auth); bot detection; request size limits.
- Strict CORS; security headers validated continuously; WAF; API gateway for authn/z, throttling, validation, observability.
- Network segmentation, deny-by-default policies.
Detection & verification
- Security-relevant logging to SIEM, tamper-resistant retention; alerting.
- Continuous vulnerability scanning (app, container, host, cloud config); periodic pentests/red teaming.
- SAST + DAST + IAST + SCA in CI with quality gates; IaC + image scanning; policy-as-code.
- SBOMs, provenance/signature verification, trusted registries.
Process
- Secure SDLC, DevSecOps gates, continuous threat modeling (assets, trust boundaries, abuse cases).
- Map Top 10 → controls → tests; use ASVS levels for depth.
- Incident response plan with exercises; recurring risk assessments; compliance mapping (ISO 27001, GDPR, NIST); training.

## Dependency security & governance
- Regular update cadence; emergency CVE runbook; don't run old/forked framework versions.
- Commit exactly one lockfile; `npm ci` in CI; `npm audit --omit=dev` gate (triage by exploitability).
- Minimal dependencies; prefer maintained libs with security policies; remove unused.
- Review postinstall scripts and provenance (`npm audit signatures`, Socket).
- Dependabot / Renovate / Snyk continuous monitoring; scoped private registry.
- SBOM via CycloneDX (`cyclonedx-npm`) → Dependency-Track.

## Security testing for frontends
RBAC tests (each role sees/can do only what it should), token expiry/refresh behavior, cookie flags, CSP violations
(report-only in staging), XSS payload tests on rich-text/markdown inputs, CSRF on mutating endpoints, secrets in
config/logs/bundles, OWASP ZAP baseline scan (DAST) against preview environments.
