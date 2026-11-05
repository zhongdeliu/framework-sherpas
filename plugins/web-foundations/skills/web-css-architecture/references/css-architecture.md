# CSS Architecture for Web Frontends

Without explicit architecture, teams drift into specificity wars, duplicated rules and fragile overrides.
Architecture = naming + selector strategy + component boundaries + tokens + responsive behavior + tooling.

## Methodologies
| Methodology | Idea | Good for |
|---|---|---|
| BEM | `.block__element--modifier`, self-documenting, collision-free | default naming inside components & global layers |
| ITCSS | layers generic → explicit: settings, tools, generic, elements, objects, components, utilities | ordering global styles, specificity grows progressively |
| SMACSS | base, layout, module, state, theme | categorizing global rules |
| OOCSS | separate structure from skin, container from content | reusable visual objects |
| SUITCSS | `ComponentName`, `ComponentName--modifier`, `ComponentName-descendant` | component libraries |
| CUBE CSS | Composition, Utility, Block, Exception; low specificity | modern token/utility-heavy systems |
If the framework scopes component styles (Angular emulated encapsulation, Vue/Svelte/Astro scoped styles, CSS Modules), naming
matters less inside components. For global or unscoped styles a strict methodology is **mandatory**.

## Styling patterns
- **Component-scoped styles** (natural default) + **global tokens/primitives**.
- **Utility-first** (Tailwind) is viable — pair with tokens and conventions; avoid mixing ad hoc utilities and BEM randomly.
- CSS Modules / CSS-in-JS: idiomatic in some frameworks, redundant where the framework already scopes styles.
- Theming via CSS custom properties exposed by components (`--card-padding`) instead of piercing overrides from outside.
- Native cascade layers (`@layer reset, tokens, base, layout, components, utilities, overrides;`) to control precedence.

## Global style structure
```
src/styles/            (or src/assets/styles/)
  tokens/     _colors _spacing _typography _z-index     (CSS custom properties + Sass maps)
  utilities/  _mixins _functions _helpers
  base/       _reset _typography _globals
  layouts/    _grid _containers _shell
  themes/     _light _dark
  vendor/     _overrides                                  (3rd-party overrides, isolated)
  styles.scss                                            (entry)
```
Import order: **tokens → utilities → base → layouts → themes → vendor**. `_partials` via `@use`/`@forward`.
Only create the folders you need. Component styles live next to components. Configure the build's Sass load paths so
components can `@use 'tokens'`.

## Responsive strategies
| Strategy | Mechanism |
|---|---|
| Responsive | fluid grids + flexible media + media queries (most common) |
| Adaptive | distinct fixed layouts snapping at breakpoints |
| Fluid | relative units + `clamp()`/`calc()`, no breakpoints (great for type scales) |
| Container queries | component adapts to its container — best fit for component architecture |
Tools: Grid, Flexbox, container queries; JS breakpoint observers only for behavior changes, never for layout.

### Mobile first
Base styles for small screens, enhance with `min-width` queries. Simple hierarchy, scan-friendly content,
touch-first (no hover-only interactions), large tap targets (≥ 44–48 px), optimized media, lazy features, PWA offline.

### Responsive media
`srcset` + `sizes`; `<picture>` for art direction; AVIF/WebP with fallback; `loading="lazy"` + `decoding="async"`
off-screen; always set `width`/`height` or `aspect-ratio` (CLS). Prefer the framework's image component (priority for the
LCP image, automatic srcset, CDN loaders).

## Perceived responsiveness
Skeleton screens · optimistic updates with rollback · virtualization (virtual scroll) · stale-while-revalidate ·
prefetch likely next routes/data · section-level loading states (not page-blocking spinners) · reserve space for
async content/images/fonts.

## Resilient CSS
- **Progressive enhancement**: SSR/prerendered HTML, semantic HTML, feature detection (not UA sniffing).
- **Graceful degradation**: define acceptable fallbacks for non-critical effects.
- **Defensive CSS**: `overflow-wrap: anywhere` / `min-width: 0` in flex children / text truncation; sensible
  `min-`/`max-width`; images with fallback bg + `object-fit`; components tolerate missing optional fields, empty
  states and ~30–40 % longer translated strings; test at 200 % zoom.
- **Feature queries**: `@supports (container-type: inline-size) { … }` with a working baseline.
- **Motion**: CSS-first animations (incl. View Transitions); `@media (prefers-reduced-motion: reduce)` keeps meaning without motion.
