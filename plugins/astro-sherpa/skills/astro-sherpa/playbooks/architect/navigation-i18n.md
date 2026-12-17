# Navigation, Prefetch and i18n Routing

## MPA vs `<ClientRouter />`
| | Plain MPA (default) | `<ClientRouter />` from `astro:transitions` |
|---|---|---|
| Navigation | full page loads; native cross-document view transitions via CSS where supported | SPA-style client routing with animations |
| State across pages | none | `transition:persist` keeps islands/elements alive |
| Scripts | run on every page load | bundled scripts run once → use `astro:page-load` instead of `DOMContentLoaded` |
| Cost | none | router JS on every page, script lifecycle discipline |
Default: plain MPA. Use `<ClientRouter />` when persistent UI (audio/video player, chat widget) or animated navigation is a
real requirement. Astro's docs expect its extras to matter less as browser view-transition APIs mature.

`<ClientRouter />` essentials: put it in the shared layout `<head>`; `transition:name` (unique per page), `transition:animate`
(`fade` default, `slide`, `initial`, `none`), `transition:persist`, `transition:persist-props`; `data-astro-reload` forces a full
load; `navigate()` from `astro:transitions/client` doesn't sanitize `href` — validate input; `fallback` prop (`animate` default,
`swap`, `none`). Lifecycle events in order: `astro:before-preparation` → `astro:after-preparation` → `astro:before-swap` →
`astro:after-swap` → `astro:page-load`. `is:inline` scripts can re-run; `data-astro-rerun` forces it — guard globals.
`prefers-reduced-motion` disables animations; the router announces route changes for screen readers.

## Prefetch
- `prefetch: true` adds the script; links opt in with `data-astro-prefetch` (strategies `hover` default, `tap`, `viewport`, `load`).
- `prefetch: { prefetchAll: true, defaultStrategy }` for all internal links; opt out per link with `data-astro-prefetch="false"`.
- `<ClientRouter />` turns prefetch on with `prefetchAll: true` — set `prefetch: false` or `{ prefetchAll: false }` to change that.
- Programmatic: `prefetch('/about')` from `astro:prefetch` (client scripts only).
- Speculation Rules prerendering needs the experimental `clientPrerender` flag.
- Safari/Firefox reuse prefetched pages only with proper `Cache-Control`/`Expires`/`ETag` headers.

## i18n routing
```js
i18n: {
  locales: ['en', 'de', { path: 'french', codes: ['fr', 'fr-CA'] }],
  defaultLocale: 'en',
  routing: { prefixDefaultLocale: false },   // true → default locale also gets /en/
  fallback: { de: 'en' },                    // missing de pages → en (redirect by default, fallbackType: 'rewrite' to serve)
}
```
- Folder names under `src/pages/` must match locales (or custom `path`s).
- `prefixDefaultLocale: true` needs a root `src/pages/index.astro`; `redirectToDefaultLocale` only matters then.
- `routing: 'manual'` disables Astro's i18n middleware — compose `middleware()` from `astro:i18n` yourself.
- `domains` maps locales to origins; needs `site`, `output: 'server'` and an adapter (Node, Vercel).
- Helpers from `astro:i18n`: `getRelativeLocaleUrl`, `getAbsoluteLocaleUrl`, `getRelativeLocaleUrlList`, `getPathByLocale`,
  `getLocaleByPath`, `pathHasLocale`. `Astro.currentLocale` works everywhere; `Astro.preferredLocale(List)` only on on-demand pages.
- Translated content lives in collections (one entry per locale, or a locale folder per collection); UI strings in a small
  dictionary module or an i18n library — Astro routes, it doesn't translate.
