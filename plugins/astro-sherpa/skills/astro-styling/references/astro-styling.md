# Styling in Astro

Methodologies, tokens/theming, responsive strategies and resilient CSS live in the `web-css-architecture` skill.

## Scoping
- `<style>` in `.astro` is scoped: selectors get a `data-astro-cid-*` attribute. Scoped styles **don't reach child Astro
  components** — style the wrapper, pass a `class`, or expose CSS custom properties.
- `scopedStyleStrategy`: `'attribute'` (default, +1 specificity via attribute), `'class'` (+1 via class), `'where'` (`:where()`,
  zero added specificity — easiest to override from global layers).
- `<style is:global>` for resets/layout-level rules; `article :global(h1)` inside a scoped block for slotted or rendered Markdown/CMS
  content. Keep both to layouts and content wrappers.
- `class:list={['card', { 'card--active': active }]}` for conditional classes (clsx semantics).
- `<style define:vars={{ accent }}>` exposes frontmatter values as custom properties (`var(--accent)` — the key name is kept).

## Passing classes to children
```astro
---
const { class: className, ...rest } = Astro.props;   // `class` is reserved → rename
---
<div class:list={['box', className]} {...rest}><slot /></div>
```
With the default `attribute` strategy, forward `...rest` so the parent's `data-astro-cid-*` reaches the element; not needed with
`'class'`/`'where'`.

## Where CSS comes from (lowest → highest precedence)
1. `<link rel="stylesheet">` in `<head>` (files in `public/` or external — no processing).
2. Imported CSS (`import '../styles/global.css'` in frontmatter; npm CSS via `import 'pkg/styles.css'`; extension-less package
   exports need `vite.ssr.noExternal`). Later imports win.
3. Scoped `<style>` blocks.
Import the layout's global CSS first so component styles override it. Since 6.0, `<script>`/`<style>` render in source order.

## Tooling
| Need | Setup |
|---|---|
| Tailwind 4 | `npx astro add tailwind` (5.2+): installs `@tailwindcss/vite`, creates `src/styles/global.css` with `@import "tailwindcss";` — import it in the layout. Remove the legacy `@astrojs/tailwind` integration when upgrading from Tailwind 3. Prettier: `prettier-plugin-tailwindcss` last in `plugins`. |
| Sass/Less/Stylus | install the preprocessor (`sass`), use `<style lang="scss">` |
| PostCSS | `postcss.config.*` in the root (picked up via Vite) |
| Lightning CSS | install `lightningcss`, `vite: { css: { transformer: 'lightningcss' } }` |
| CSS Modules | in framework components (`*.module.css`); `.astro` files don't need them (already scoped) |
| Fonts | Fonts API → CSS variable (`font-family: var(--font-inter)`); with Tailwind 4: `@theme inline { --font-sans: var(--font-inter); }` |

## Islands & content
- Framework components style themselves with their own tooling (Svelte/Vue scoped styles, CSS Modules, Tailwind classes); share
  design tokens as CSS custom properties defined globally, not as JS theme objects passed as props.
- Rendered Markdown/MDX: style through a wrapper (`.prose :global(h2)`) or Tailwind Typography; MDX component maps for richer elements.
- `<ClientRouter />`: animations via `transition:animate`; custom keyframes in `<style is:global>`; respect `prefers-reduced-motion`.

## Production behavior
- CSS is minified and code-split per page; `build.inlineStylesheets: 'auto'` (default) inlines sheets under Vite's
  `assetsInlineLimit` (4 kB), `'always'`/`'never'` to force.
- Responsive images: `image.responsiveStyles` adds zero-specificity `:where()` styles; leave it off with Tailwind 4 (cascade layers conflict).

## Smells
`is:global` in components · deep `:global()` chains · `!important` to beat scoped attribute specificity (switch strategy or use
layers) · styles for a child component written in the parent · duplicated tokens in islands · legacy `@astrojs/tailwind` on Tailwind 4.
