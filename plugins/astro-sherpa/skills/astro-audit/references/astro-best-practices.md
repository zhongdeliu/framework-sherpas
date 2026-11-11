# Astro Best-Practice Checklist

IDs let reviews and audits cite rules (`AS-ISL-02`). Severity is the *default* — adjust for context.
Severity scale: **blocker** (bug, security hole, data loss, broken build) · **major** (perf regression, architecture violation,
risky pattern) · **minor** (maintainability) · **nit** (style/consistency). Version notes in brackets; judge against the
project's installed Astro version.

## Components & templates (AS-CMP)
| ID | Rule | Sev |
|---|---|---|
| CMP-01 | Pages stay thin: data access in `lib/` or collections, not duplicated fetch logic across components | minor |
| CMP-02 | Props typed with `interface Props`; `Astro.props` destructured with defaults | minor |
| CMP-03 | Valid, closed HTML [7.0+: the Rust compiler errors on unclosed tags and no longer auto-corrects nesting like `<div>` in `<p>`] | major |
| CMP-04 | Intentional whitespace between inline elements written explicitly (`{" "}`) [7.0+: `compressHTML` defaults to `'jsx'`] | minor |
| CMP-05 | `class:list` for conditional classes instead of string concatenation | nit |
| CMP-06 | Logic computed in frontmatter, not in template expressions | minor |
| CMP-07 | Framework components never import `.astro` components — pass Astro output through slots | major |
| CMP-08 | Layout owns `<html>`/`<head>`; one shared SEO head component | minor |

## Islands & client JS (AS-ISL)
| ID | Rule | Sev |
|---|---|---|
| ISL-01 | No `client:*` directive on framework components used only for markup | major |
| ISL-02 | Latest directive that meets the UX (`visible`/`idle`/`media` before `load`); `client:load` has a reason | major |
| ISL-03 | `client:only` has a framework value and a sized `slot="fallback"`; never for SEO-relevant content | major |
| ISL-04 | No functions (handlers, render props) as props to hydrated components | major |
| ISL-05 | Island props small and serializable (IDs, not whole datasets) | minor |
| ISL-06 | One primary UI framework per site; a second one only with a migration/library reason | minor |
| ISL-07 | Shared island state via a Nano Stores (or framework store) module, not `window` globals or prop drilling | minor |
| ISL-08 | Server islands: sized fallback, small props, `Referer` guarded, stable `ASTRO_KEY` for multi-instance/rolling deploys | major |
| ISL-09 | Processed `<script>` by default; `is:inline` / `define:vars` on scripts only with a reason; with `<ClientRouter />`, setup in `astro:page-load` | minor |

## Content & SEO (AS-CNT)
| ID | Rule | Sev |
|---|---|---|
| CNT-01 | Structured content in collections with schemas — no `Astro.glob()` [removed 6.0] or ad hoc `import.meta.glob` over content | major |
| CNT-02 | `src/content.config.ts` with loaders; no legacy `src/content/config.ts`, `type:` collections, `entry.slug`, `entry.render()` [legacy removed 6.0] | blocker on ≥6.0, major on 5.x |
| CNT-03 | `z` imported from `astro/zod` [6.0+; `astro:content`/`astro:schema` exports deprecated] | minor |
| CNT-04 | Explicit sort on `getCollection()` results | minor |
| CNT-05 | Drafts/private entries excluded from production builds | major |
| CNT-06 | `getLiveEntry()`/`getLiveCollection()` results check `error` before use | major |
| CNT-07 | remark/rehype plugins configured through `markdown.processor: unified()` with `@astrojs/markdown-remark` [7.0+: Sätteri default; legacy keys deprecated] | major |
| CNT-08 | Content images co-located and typed with `image()` so they're optimized | minor |
| CNT-09 | `site` set; canonical, sitemap and RSS (where relevant) derive from it | minor (major for public SEO sites) |

## Rendering & routing (AS-RND)
| ID | Rule | Sev |
|---|---|---|
| RND-01 | On-demand rendering only where a request is needed; whole pages not made dynamic for one widget (→ server island) | major |
| RND-02 | Adapter configured whenever any route is on-demand or uses `server:defer` | blocker |
| RND-03 | Headers, cookies, redirects set in page frontmatter, never in child components/layouts (HTML streaming) | major |
| RND-04 | No personalized, draft or role-specific data in prerendered output | blocker |
| RND-05 | `<ClientRouter />` only for a concrete need; scripts, globals and focus handled across navigations | minor |
| RND-06 | Graduated experimental flags removed; experimental features labelled and isolated | minor |
| RND-07 | No removed/renamed APIs: `<ViewTransitions />`, `output: 'hybrid'`, `TRANSITION_*` constants, `@astrojs/db` [7.0], `Astro.locals.runtime` on Cloudflare [6.0] | major |

## Server features (AS-SRV)
| ID | Rule | Sev |
|---|---|---|
| SRV-01 | Actions and endpoints validate input with a schema (`astro/zod`) | major |
| SRV-02 | Authorization inside every action/endpoint handler (actions are public POST endpoints under `/_actions/`) | blocker |
| SRV-03 | Middleware: named `onRequest`, `locals` mutated not replaced, `App.Locals` typed, prerender-time behavior guarded | minor |
| SRV-04 | No authorization by string-matching the raw pathname in `src/fetch.ts`/middleware — use a router (Hono) or check in the route | blocker |
| SRV-05 | Sessions regenerated on login, destroyed on logout; shared driver for multi-instance deployments | major |
| SRV-06 | Route cache never stores personalized/authorized responses under shared keys | blocker |
| SRV-07 | Endpoints return correct status codes and handle unsupported methods deliberately | minor |
| SRV-08 | Form actions follow Post/Redirect/Get; `getActionResult` errors shown to the user | minor |

## Security (AS-SEC)
| ID | Rule | Sev |
|---|---|---|
| SEC-01 | `set:html` only with trusted or sanitized content | blocker |
| SEC-02 | Secrets only in `astro:env` server secrets (or server-only env); nothing secret in `PUBLIC_*` or `context: 'client'` | blocker |
| SEC-03 | `security.checkOrigin` not disabled | major |
| SEC-04 | CSP configured for public sites (`security.csp`) [stable 6.0] or at the host | major |
| SEC-05 | Remote image `image.domains`/`remotePatterns` narrow (no protocol-only wildcards) | minor |
| SEC-06 | Redirect and `navigate()` targets from user input validated | major |
| SEC-07 | JSON-LD via `set:html={JSON.stringify(...)}` escapes `<` when values come from users/CMS | major |

## Assets & performance (AS-AST, AS-PERF)
| ID | Rule | Sev |
|---|---|---|
| AST-01 | `<Image>`/`<Picture>` from `astro:assets` for `src/` images; `alt` always (empty for decorative) | minor |
| AST-02 | LCP image has `priority` and known dimensions | major |
| AST-03 | Fonts via the Fonts API [6.0+] or self-hosted WOFF2 with preload; no render-blocking third-party font CSS | minor |
| AST-04 | `public/` only for files that need a stable URL | nit |
| PERF-01 | JS per page within budget; framework runtimes and island count reviewed on key pages | major |
| PERF-02 | Prefetch strategy deliberate (not `prefetchAll` + `load` everywhere) | nit |
| PERF-03 | Large static builds measured (`astro build --timings`) before reaching for experimental build flags | nit |

## Styling (AS-STY)
| ID | Rule | Sev |
|---|---|---|
| STY-01 | Scoped styles by default; `is:global`/`:global()` limited to layouts/resets | minor |
| STY-02 | Dynamic values via `define:vars` / CSS custom properties, not inline `style` sprawl | nit |
| STY-03 | Tailwind 4 via `@tailwindcss/vite`, not the legacy `@astrojs/tailwind` integration | minor |

## Testing, accessibility & config (AS-TEST, AS-A11Y, AS-CFG)
| ID | Rule | Sev |
|---|---|---|
| TEST-01 | `astro check` runs in CI (with TypeScript 6 — it refuses TS 7.0 as of Nov 2026; TS 7.1+ path: experimental `@astrojs/ts-content-mapper`) | major |
| TEST-02 | Unit tests use `getViteConfig()`; `.astro` components tested via the Container API (experimental) or E2E | minor |
| TEST-03 | E2E runs against `astro build` + `astro preview`, not the dev server | minor |
| TEST-04 | Changed behavior has tests; no `.only`/`.skip` left behind | major |
| A11Y-01 | `lang` on `<html>`, landmarks, headings in order, `alt` text | major |
| A11Y-02 | Interactive islands keyboard-accessible with visible focus | major |
| A11Y-03 | View transitions respect reduced motion; focus/announcements not broken by custom swaps | minor |
| CFG-01 | Strict tsconfig preset (`astro/tsconfigs/strict` or `strictest`) | minor |
| CFG-02 | Node version pinned and inside Astro's `engines` range (Node 22 since 6.0; ≥ 22.22 since 7.4) | major |
| CFG-03 | One lockfile; majors upgraded with `@astrojs/upgrade`, one at a time | minor |
| CFG-04 | `trailingSlash` and `build.format` match the host's routing and canonical URLs | minor |
