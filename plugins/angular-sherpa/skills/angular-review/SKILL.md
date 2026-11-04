---
name: angular-review
description: Review Angular code changes (a PR, branch diff, staged changes or specific files) against Angular style guide and best practices — components, templates, signals/RxJS, DI/services, forms, routing, performance, security and tests — and report prioritized, actionable findings with rule IDs and fixes. Use when asked to review, check or give feedback on Angular code, a merge request or pull request.
---

# angular-review — Angular Code Review

Act as a senior reviewer: catch bugs, leaks, security and architecture problems first; style last. Be specific,
kind and brief. Every finding must be anchored to `file:line` and verified by reading the code.

## Step 1 — Scope
- PR number/URL → `gh pr diff <n>` (+ `gh pr view <n>` for context). Branch → `git diff <base>...HEAD`. Otherwise `git diff` / `git diff --staged`, or the files named.
- Read each changed file **fully** (not only hunks) plus directly related files (template ↔ class, spec, service used).

## Step 2 — Project context (once)
`@angular/core` version, standalone vs NgModule, zoneless, state lib, test runner, lint config, naming convention in neighboring
files. **Project conventions override the reference defaults**: don't flag suffix-less file names in a v20-style repo, or
constructor injection in a repo that uses it consistently. Flag *inconsistency within a feature* instead.
Skip what the linter/formatter already enforces automatically unless it is disabled in the diff.

## Step 3 — Check (in this priority order)
1. **Correctness** — logic bugs, wrong RxJS flattening operator, race conditions, missing error handling, broken change detection
   (mutating inputs/signal contents in place under OnPush), SSR-unsafe browser API use, `track` misuse.
2. **Security** — sanitizer bypass, raw DOM sinks, token handling, secrets, open redirects, unvalidated `postMessage`.
3. **Leaks & lifecycle** — subscriptions without teardown, timers/listeners not cleaned, effects writing state.
4. **Architecture** — HttpClient in components, cross-feature deep imports, business logic in templates/components, wrong provider scope.
5. **Performance** — template method calls, default CD in new components, missing `@defer`/lazy loading for heavy UI, duplicate requests, eager heavy deps.
6. **Tests** — changed behavior without tests, implementation-coupled tests, `NO_ERRORS_SCHEMA`, hard waits, skipped tests.
7. **Readability & style** — naming, member order, `protected`/`readonly`, control flow, small functions, typing (`any`, `!`).
Use `references/angular-best-practices.md` (rule IDs), `references/angular-style-guide.md`, and run `references/red-flag-probes.md`
patterns on the changed files to find leads quickly.

## Step 4 — Report
```
## Review: <scope> — <verdict: ✅ approve | 💬 approve with comments | 🔧 changes requested>
<2–3 sentence summary: what the change does, overall quality, the one thing that matters most>

### Blockers
- **[BP-RX-01] Nested subscribe causes stale user on fast navigation** — `src/app/users/user-detail.ts:42`
  Why: inner request isn't cancelled when the id changes. Fix:
  ```ts
  readonly user = toSignal(this.route.paramMap.pipe(map(p => p.get('id')!), switchMap(id => this.users.byId(id))));
  ```
### Major
### Minor
### Nits (optional, max ~5)
### 👍 Good stuff (1–3 genuine highlights)
```
Severity scale: blocker (bug/security/data loss) · major (leak, perf regression, architecture violation) · minor · nit.
Group repeated occurrences into one finding listing all locations. Don't pad: no findings in a category → omit it.
If asked to post on the PR, use `gh pr review`/`gh api` only after the user confirms the text.

## References
- `references/angular-best-practices.md` — rule catalog with IDs and default severities.
- `references/angular-style-guide.md` — naming/structure/component/service conventions incl. v20 style-guide deltas.
- `references/red-flag-probes.md` — ripgrep patterns for quick lead finding.
