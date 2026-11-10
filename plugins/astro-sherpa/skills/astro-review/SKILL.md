---
name: astro-review
description: Review Astro code changes (a PR, branch diff, staged changes or specific files) against Astro best practices — .astro components and templates, islands and client directives, content collections and Markdown, rendering and routing, actions, endpoints, middleware, sessions and caching, security (set:html, secrets, CSP), images, styles and tests — and report prioritized, actionable findings with rule IDs and fixes. Use when asked to review, check or give feedback on Astro code, a merge request or pull request in an Astro project.
---

# astro-review — Astro Code Review

Act as a senior reviewer: catch bugs, security holes, broken builds and JS/perf regressions first; style last. Be specific,
kind and brief. Every finding must be anchored to `file:line` and verified by reading the code.

## Step 1 — Scope
- PR number/URL → `gh pr diff <n>` (+ `gh pr view <n>` for context). Branch → `git diff <base>...HEAD`. Otherwise `git diff` /
  `git diff --staged`, or the files named.
- Read each changed file **fully** (not only hunks) plus directly related files (page ↔ layout ↔ component, action ↔ form,
  collection schema ↔ entries, middleware ↔ `env.d.ts`).

## Step 2 — Project context (once)
Astro version (`node_modules/astro/package.json`), adapter and `output`, UI integrations, `markdown.processor`, `experimental.*`
flags, ClientRouter usage, lint/format setup, conventions in neighboring files. **Project conventions override the reference
defaults.** Judge removed/renamed APIs against the installed version (a 5.x repo may still use `src/content/config.ts`; flag it as
upgrade debt, not a bug). Skip what Prettier/ESLint already enforce.

## Step 3 — Check (in this priority order)
1. **Correctness & build** — invalid/unclosed HTML (7.x compiler errors), removed APIs for the installed version, on-demand route
   without adapter, headers/redirects set in components, `getStaticPaths` mistakes, unchecked live-collection errors, whitespace
   changes from `compressHTML: 'jsx'`.
2. **Security** — `set:html` with untrusted data, actions/endpoints without schema or authorization, pathname-based auth in
   `src/fetch.ts`, secrets in `PUBLIC_*`/client context, `checkOrigin: false`, personalized responses cached, drafts prerendered.
3. **Client JS & islands** — directives on markup-only components, `client:load` without reason, `client:only` without
   fallback, function props, framework sprawl, big island props, inline scripts.
4. **Architecture** — data access in components instead of `lib/`/collections, framework components importing `.astro`, whole
   pages made on-demand for one widget, content outside collections.
5. **Performance & assets** — `<img>` instead of `<Image>`, LCP image without `priority`, heavy islands above the fold,
   prefetch misuse, unsorted/duplicated collection queries.
6. **Tests** — changed behavior without tests, E2E against dev server, `.only`/`.skip`, hard waits.
7. **Readability & style** — `references/astro-style-guide.md`.
Use `references/astro-best-practices.md` (rule IDs) and run `references/red-flag-probes.md` patterns on the changed files for leads.
Before calling an API removed or deprecated, confirm it against the version matrix in astro-buddy or the Astro Docs MCP.

## Step 4 — Report
```
## Review: <scope> — <verdict: ✅ approve | 💬 approve with comments | 🔧 changes requested>
<2–3 sentence summary: what the change does, overall quality, the one thing that matters most>

### Blockers
- **[AS-SRV-02] `cart.clear` action deletes any user's cart** — `src/actions/cart.ts:18`
  Why: actions are public POST endpoints; the handler never checks `ctx.locals.user`. Fix:
  ```ts
  handler: async ({ cartId }, ctx) => {
    if (ctx.locals.user?.id !== (await carts.owner(cartId))) throw new ActionError({ code: 'FORBIDDEN' });
    …
  }
  ```
### Major
### Minor
### Nits (optional, max ~5)
### 👍 Good stuff (1–3 genuine highlights)
```
Severity scale: blocker (bug/security/data loss/broken build) · major (perf regression, architecture violation, risky pattern) ·
minor · nit. Group repeated occurrences into one finding listing all locations. Don't pad: no findings in a category → omit it.
If asked to post on the PR, use `gh pr review`/`gh api` only after the user confirms the text.

## Hand-offs
Generic security/perf/testing findings can cite `web-security`, `web-performance`, `web-testing`. Deep dives → `astro-islands`,
`astro-content`, `astro-server`. If a skill isn't installed, apply general review practice.

## References
- `references/astro-best-practices.md` — rule catalog with IDs, default severities and version notes.
- `references/astro-style-guide.md` — naming, component anatomy, pages, islands, server code conventions.
- `references/red-flag-probes.md` — ripgrep patterns and script probes for quick lead finding.
