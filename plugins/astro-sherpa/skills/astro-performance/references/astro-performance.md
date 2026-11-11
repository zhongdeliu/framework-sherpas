# Astro Runtime Performance

CWV targets, the symptom → cause map and loading patterns live in the `web-performance` skill. This file maps them onto Astro.

## Astro causes behind Core Web Vitals
| Metric | Typical Astro causes | Fix |
|---|---|---|
| **LCP** | LCP image as plain `<img>` or without `priority`; on-demand page blocked on slow APIs; render-blocking third-party fonts; hero rendered by a `client:only` island | `<Image priority>`; prerender or server island + cache; Fonts API with `preload`; server-render the hero |
| **INP** | many `client:load` islands hydrating at once; heavy framework runtime; big serialized props; third-party scripts on the main thread | downgrade directives; lighter framework or `<script>`; trim props; defer/Partytown third parties |
| **CLS** | islands/server-island fallbacks with the wrong size; images without dimensions; late font swaps; `<ClientRouter />` swaps without reserved space | sized fallbacks; `<Image>` (dimensions inferred); `optimizedFallbacks` from the Fonts API |

## JS budget per page
- Zero JS is the baseline: `.astro` components ship none. Every `client:*` adds the island's code + serialized props; each UI
  framework adds its runtime once per page.
- Inventory: `rg -c 'client:(load|idle|visible|media|only)' src -g '*.{astro,mdx}'`; after `astro build`, list `dist/_astro/*.js`
  sizes and check which pages load which chunks (DevTools Coverage / Network on the built site).
- Levers in order: remove directives from markup-only components → `visible`/`idle`/`media` instead of `load` → merge tiny islands →
  replace an island with `<script>`/custom element → drop a second framework → Preact/Svelte/Solid for small widgets.

## Images (`astro:assets`)
- `<Image>`/`<Picture>` for images in `src/` (dimensions inferred, WebP by default, lazy + async decoding); `priority` on the LCP
  image only (eager + `fetchpriority="high"`).
- Responsive: `layout: 'constrained' | 'full-width' | 'fixed'` per image or `image.layout` globally, plus `image.responsiveStyles: true`
  (default `false`) so the generated sizes actually resize. With Tailwind 4 keep `responsiveStyles` off and style yourself.
- `<Picture formats={['avif', 'webp']}>` for art direction/modern formats; most modern format first.
- Remote images are optimized only for hosts in `image.domains`/`image.remotePatterns`; `inferSize` for unknown dimensions.
- `public/` images are never optimized — only for files that need a fixed URL.
- Cost: every responsive variant is generated at build (prerendered) or per request (on-demand, via `/_image`) — cache the image dir in CI.

## Fonts (Fonts API, stable 6.0)
```js
import { defineConfig, fontProviders } from 'astro/config';
export default defineConfig({
  fonts: [{ provider: fontProviders.fontsource(), name: 'Inter', cssVariable: '--font-inter', weights: ['400 700'], fallbacks: ['sans-serif'] }],
});
```
`<Font cssVariable="--font-inter" preload />` from `astro:assets` in the layout `<head>`; `font-family: var(--font-inter)`.
Defaults: weight 400, normal + italic, latin subset, WOFF2, generated optimized fallback from the last generic family (CLS ↓).
Fonts are downloaded at build and self-hosted under `_astro/fonts` (no third-party request). Preload only above-the-fold fonts.

## CSS & scripts
- `build.inlineStylesheets: 'auto'` (default) inlines stylesheets under Vite's `assetsInlineLimit` (4 kB); `'always'` removes
  render-blocking CSS requests for small sites; `'never'` for heavily cached multi-page sites.
- Processed `<script>`s are bundled, deduplicated and inlined when small; `is:inline` scripts repeat per component instance.
- Third-party scripts: load after content (`<script async>`), on interaction, or in a worker via `@astrojs/partytown`.

## Navigation
- Prefetch only where it pays: `hover` (default) or `viewport` for key journeys; `prefetchAll` + `load` floods the network.
- `<ClientRouter />` makes navigations feel instant but adds router JS to every page; MPA + prefetch is often enough.
- Experimental `clientPrerender` (Speculation Rules) for near-instant navigations in Chromium — label it experimental.
