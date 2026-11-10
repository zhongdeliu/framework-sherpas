# E2E Against the Production Build (Playwright + `astro preview`)

Locators, fixtures, mocking, flaky-test triage, visual testing and BDD live in the `web-testing` skill.

## Setup
```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  webServer: {
    command: 'npm run preview',            // serves the built dist/ (static) or the adapter's server build
    url: 'http://localhost:4321/',
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
  },
  use: { baseURL: 'http://localhost:4321/' },
});
```
Scripts: `"test:e2e": "playwright test"`; in CI run `npm run build` first. Test the production build, not `astro dev` (dev skips
optimizations, caching and prerender behavior).
- `astro preview` isn't a production server, and not every adapter supports it — for those, start the adapter's output
  (e.g. `node dist/server/entry.mjs` for `@astrojs/node`) or the host's local emulator.
- Route caching is off in dev and only testable on a build.

## Agents & local runs
- Since 7.0 (`dev`) / 7.2 (`preview`), Astro starts the server in the background when it detects an AI agent (macOS/Linux):
  lock file `.astro/dev.json` / `.astro/preview.json` with URL/port/PID; `astro preview status|logs|stop`; health check at
  `/_astro/status` (dev server). Point Playwright's `webServer.url` at that URL or let `reuseExistingServer` pick it up.
- Opt out with `ASTRO_PREVIEW_BACKGROUND=0` / `ASTRO_DEV_BACKGROUND=0`; run a second server with `--ignore-lock`.

## Astro-specific checks
| Check | How |
|---|---|
| Islands hydrate and work | interact (click, type) and assert the visible effect; one check per key island and directive type |
| `client:visible` islands | scroll into view before interacting |
| Server islands | assert the fallback first, then the loaded content (`await expect(…).toBeVisible()`) |
| `<ClientRouter />` navigation | navigate via links, assert URL + content + persisted elements; check scripts re-init (`astro:page-load`) |
| Actions/forms | submit with and without JS (`javaScriptEnabled: false` context) for progressive-enhancement forms; assert PRG redirect |
| Authorization | call `/_actions/<name>` and API routes directly with `request.post()` as an anonymous/other user → expect 401/403 |
| i18n | locale prefixes, fallbacks, `hreflang` in `<head>` |
| SEO basics | title/description/canonical per template; `sitemap-index.xml` and `rss.xml` respond and parse |
| 404/500 | unknown route → custom 404 with status 404 |
| Accessibility | `@axe-core/playwright` on each layout/template |
| Links | crawl `dist/` with a link checker (e.g. lychee, linkinator) in CI for static sites |

## CI order
install → lint → `astro check` → unit (Vitest) → `astro build` → E2E against preview/adapter output → deploy.
Cache `node_modules/.astro` (content layer, image cache) between runs to keep builds fast.
