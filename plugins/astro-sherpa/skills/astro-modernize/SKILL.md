---
name: astro-modernize
description: Upgrade and modernize Astro projects, or migrate sites to Astro. Use to plan or execute Astro major upgrades (4 → 5 → 6 → 7 with @astrojs/upgrade), migrate legacy content collections to the Content Layer, replace removed APIs (Astro.glob, ViewTransitions, output hybrid, TRANSITION_* constants, @astrojs/db), move graduated experimental flags, handle Zod 4, Node and TypeScript requirements, the Rust compiler's stricter HTML, compressHTML whitespace and the Sätteri Markdown default, or migrate from Gatsby, Next.js, Docusaurus, Jekyll, Hugo, Eleventy, WordPress and similar tools.
---

# astro-modernize — Upgrades & Migrations

Principle: **one major at a time, green build between steps, URLs unchanged.**

## Step 0 — Context
Installed `astro` and `@astrojs/*` versions (lockfile), Node version (local, CI, host), TypeScript version, `experimental.*` flags,
content config location, adapter, Markdown plugins, custom Vite plugins, test coverage (E2E/visual) to verify the upgrade. Map the
version against `references/version-matrix.md` and the support policy (current major + security fixes for one previous major).

## Workflow A — Upgrade plan
1. List the hops (e.g. 5.x → 6 → 7) and, per hop, the changes that apply to *this* repo — grep for each item in
   `references/migration-playbook.md` (red-flag probes in astro-review/astro-audit cover most of them).
2. Order: Node/TypeScript toolchain → `@astrojs/upgrade` → removed APIs → behavior changes → graduated flags → cleanup.
3. Estimate per hop (S/M/L) and define verification (build, check, E2E, visual diff, URL parity).
Deliver a checklist the team can execute PR by PR.

## Workflow B — Execute an upgrade
Follow "Every major" in the playbook, one hop per branch: bump with `npx @astrojs/upgrade` (or bump all Astro packages together),
fix build errors in playbook order, run verification, write down anything the playbook missed. Ask before running networked
installs or touching CI/hosting settings.

## Workflow C — Modernize within a major
Adopt stable features where they pay: Content Layer + loaders, `astro:env`, server islands, Fonts API, CSP, route caching,
`<Image>` responsive layouts, Actions instead of hand-rolled endpoints. Keep experimental flags out of production unless the team
accepts the churn.

## Workflow D — Migrate to Astro
Fit check, inventory, URL parity and the tool-specific hints in `references/migrate-to-astro.md`.

## Guardrails
- Don't skip majors or combine an upgrade with feature work in one PR.
- Don't leave `legacy.*` escape hatches in place — they're removed in the next major.
- Don't upgrade TypeScript to 7.x for a project that relies on `astro check`.

## Hand-offs
Architecture decisions during migrations → `astro-architect`; content model → `astro-content`; tests for verification →
`astro-testing`. If a skill isn't installed, apply general upgrade practice.

## References
- `references/migration-playbook.md` — per-major steps (4→5, 5→6, 6→7) with before/after, verification.
- `references/version-matrix.md` — features per version, outdated idioms, toolchain notes, support policy (shared copy with astro-buddy).
- `references/migrate-to-astro.md` — official migration guides, general approach, tool-specific hints.
