# Red-Flag Probes (Astro)

Fast `rg` probes to locate likely issues. A hit is a **lead, not a finding** — read the code before reporting.
Run against changed files (review) or `src/` + config files (audit). Exclude `node_modules`, `dist`, `.astro`, `.vercel`, `.netlify`.

**Shell hygiene:** always quote globs and patterns (`-g '*.astro'`); unquoted, zsh/bash may expand or reject them and the probe
silently reports 0. Treat a surprising 0 as a probe failure until a known hit confirms it. Probes with lookaheads need `-P` (PCRE2).
**Table escaping:** `\|` in the table is only the Markdown escape for `|` — type a plain `|` in the real command
(in a ripgrep regex `\|` matches a literal pipe, so a verbatim copy silently finds nothing). In ripgrep `-L` means
`--follow`, not "files without match" — use `--files-without-match`. "No such file" / "No files were searched" errors only mean
the folder doesn't exist in this project. No `rg`? Use `git grep -nE` (or `grep -rnE --include`) with the same regex; PCRE
lookaheads (`-P`) need `git grep -P` or `grep -P`.
`CFG` = `astro.config.*`; `FW` = framework component files: `-g '*.{tsx,jsx,vue,svelte}'`.

| Probe | Command / pattern | Why it matters | Rule |
|---|---|---|---|
| Raw HTML injection | `rg -n 'set:html' src` | XSS if the value isn't trusted | SEC-01 |
| Removed glob API | `rg -n 'Astro\.glob\(' src` | removed in 6.0 | CNT-01 |
| Old router component | `rg -n 'ViewTransitions' src` | renamed 5.0, removed 6.0 | RND-07 |
| Legacy content config | `ls src/content/config.ts src/content/config.js 2>/dev/null` | legacy collections removed in 6.0 | CNT-02 |
| Legacy entry API | `rg -n '\.render\(\)\|\bentry\.slug\b' src` and `rg -n "type:\s*['\"](content\|data)['\"]" src/content*` | pre-Content-Layer patterns | CNT-02 |
| Zod from old module | `rg -n "from ['\"]astro:(content\|schema)['\"]" src \| rg '\bz\b'` | use `astro/zod` | CNT-03 |
| Zod 3 string formats | `rg -n 'z\.string\(\)\.(email\|url\|uuid\|datetime\|ip)\(' src` | deprecated in Zod 4 (6.0+), never warns | CNT-03 |
| Hybrid output | `rg -n "output:\s*['\"]hybrid" astro.config.*` | removed in 5.0 | RND-07 |
| Removed transition constants | `rg -n 'TRANSITION_[A-Z_]+' src` | removed in 7.0 | RND-07 |
| Removed DB integration | `rg -n '@astrojs/db\|astro:db' package.json astro.config.* src` | removed in 7.0 | RND-07 |
| Cloudflare runtime locals | `rg -n 'locals\.runtime' src` | replaced by `cloudflare:workers` in 6.0 | RND-07 |
| Graduated experimental flags | `rg -n -A12 'experimental:\s*\{' astro.config.*` then look for `rustCompiler\|queuedRendering\|advancedRouting\|cache\|routeRules\|logger\|csp\|fonts\|liveContentCollections\|session` | dead flags after graduation (7.0/6.0/5.7) | RND-06 |
| Legacy Markdown plugin keys | `rg -n 'remarkPlugins\|rehypePlugins' astro.config.*` and `rg -n 'processor' astro.config.*` | 7.0: need `processor: unified()` | CNT-07 |
| Legacy Tailwind integration | `rg -n '@astrojs/tailwind' package.json` | Tailwind 4 uses `@tailwindcss/vite` | STY-03 |
| Eager hydration | `rg -c 'client:load' src` vs `rg -c 'client:(idle\|visible\|media\|only)' src` | most expensive directive | ISL-02 |
| `client:only` without framework | `rg -nP 'client:only(?!=)' src` | build/runtime error | ISL-03 |
| Function props to islands | `rg -nP '<[A-Z]\w*[^>]*\bclient:[^>]*\bon[A-Z]\w*=\{' src -g '*.astro'` | functions can't be serialized | ISL-04 |
| Inline / unprocessed scripts | `rg -n '<script[^>]*(is:inline\|define:vars)' src -g '*.astro'` | no TS/bundling, duplicated per instance | ISL-09 |
| `DOMContentLoaded` under ClientRouter | `rg -l 'ClientRouter' src` non-empty and `rg -n 'DOMContentLoaded' src` | runs only on the first page | ISL-09 |
| Global styles | `rg -n 'is:global\|:global\(' src -g '*.astro'` | style leaks | STY-01 |
| Plain `<img>` | `rg -n '<img\s' src -g '*.{astro,mdx}'` | unoptimized, CLS risk | AST-01 |
| On-demand routes | `rg -ln 'export const prerender\s*=\s*false' src` + `rg -n "output:\s*['\"]server" astro.config.*` | needs adapter + a reason | RND-01/02 |
| Adapter present | `rg -n 'adapter:' astro.config.*` | required for on-demand/server islands | RND-02 |
| Response control outside pages | `rg -n 'Astro\.(redirect\|response\|cookies\.set)' src/components src/layouts` | ignored once HTML streams | RND-03 |
| Actions without input schema | `rg -nUP 'defineAction\(\{(?:(?!input:)[\s\S])*?handler' src/actions` | unvalidated public endpoint | SRV-01 |
| Actions files without authz signals | `rg --files-without-match 'locals\.\|session\|ActionError' src/actions -g '*.ts'` | possible missing authorization | SRV-02 |
| Pathname-based auth | `rg -n 'pathname\.(startsWith\|includes)\(' src/fetch.* src/middleware*` | bypassable authorization | SRV-04 |
| Locals replaced | `rg -n 'locals\s*=\s*[^=]' src/middleware*` | throws at runtime | SRV-03 |
| Cache near user data | `rg -l 'cache\.set\(' src \| xargs -r rg -l 'locals\.user\|session'` | personalized response cached | SRV-06 |
| Secrets in public vars | `rg -n 'PUBLIC_\w*(SECRET\|TOKEN\|KEY\|PASSWORD)' src .env* astro.config.*` | shipped to the client | SEC-02 |
| Server env in client code | `rg -nP 'import\.meta\.env\.(?!PUBLIC_\|MODE\|PROD\|DEV\|BASE_URL\|SITE\b)' src -g '*.{tsx,jsx,vue,svelte}'` | undefined at runtime or leaked | SEC-02 |
| Client-context secrets | `rg -n "context:\s*['\"]client['\"][^}]*access:\s*['\"]secret" astro.config.*` | unsupported, leaks intent | SEC-02 |
| Origin check off | `rg -n 'checkOrigin:\s*false' astro.config.*` | CSRF protection disabled | SEC-03 |
| Wide remote images | `rg -n -A3 'remotePatterns' astro.config.*` (look for protocol-only entries) | image proxy abuse | SEC-05 |
| Unsorted collections | `rg -l 'getCollection\(' src \| xargs -r rg --files-without-match '\.sort\('` | non-deterministic order — matters only where order is visible (listings, prev/next); `getStaticPaths` and feeds are fine | CNT-04 |
| Drafts | `rg -n 'draft' src/content* src/pages` | check prod filtering | CNT-05 |
| Live entry without error check | `rg -l 'getLive(Entry\|Collection)\(' src \| xargs -r rg --files-without-match '\berror\b'` | crash on loader failure | CNT-06 |
| Missing `lang` | `rg -nP '<html(?![^>]*\blang=)' src -g '*.astro'` | screen readers, SEO | A11Y-01 |
| Missing `site` | `rg -n "site:\s*['\"]https?://" astro.config.*` (no hit = missing) | broken canonical/sitemap/RSS | CNT-09 |
| Focused/skipped tests | `rg -n '\.(only\|skip)\(' -g '*.{test,spec}.{ts,js}'` | lost coverage / CI risk | TEST-04 |
| Hard waits in E2E | `rg -n 'waitForTimeout' -g '*.spec.ts'` | flaky tests | TEST-04 |
| Console noise | `rg -n 'console\.(log\|debug)' src` | leaks data, noise | CMP |
| Deep relative imports | `rg -n "from ['\"](\.\./){3,}" src` | missing path aliases | CFG-01 |

Not greppable — use the tools instead: unclosed/invalid HTML (CMP-03) → `astro build` (7.x errors) or `astro check`;
type errors → `astro check` (needs TypeScript 6 — it refuses TS 7.0); whitespace changes from `compressHTML: 'jsx'` (CMP-04) → visual diff of key pages.

## Script probes
**Islands per file** (lead for PERF-01/ISL-06 — compare with what the page needs):
```bash
rg -c 'client:(load|idle|visible|media|only)' src -g '*.{astro,mdx}' | sort -t: -k2 -nr | head -20
```
**UI frameworks in use** (each adds a runtime to pages that hydrate it):
```bash
rg -o '"@astrojs/(react|preact|vue|svelte|solid-js|alpinejs)"' package.json
```
**Unused integrations** (lead — some are used only via config):
```bash
for d in $(node -p "Object.keys(require('./package.json').dependencies||{}).filter(d=>d.startsWith('@astrojs/')).join(' ')"); do
  rg -q --fixed-strings "$d" astro.config.* src || echo "unused? $d"
done
```
