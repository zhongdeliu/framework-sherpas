---
name: astro-styling
description: Styling in Astro projects. Use to structure global vs component styles in .astro files, understand scoped styles (data-astro-cid, scopedStyleStrategy), use is:global/:global(), class:list and define:vars, pass classes to child components, control CSS import order and precedence, set up Tailwind 4 (@tailwindcss/vite, astro add tailwind, migrating off @astrojs/tailwind), Sass/PostCSS/Lightning CSS, style framework islands and rendered Markdown, wire the Fonts API into CSS, or review styles in an Astro codebase.
---

# astro-styling — Styling in Astro

## Step 0 — Context
Astro version, `scopedStyleStrategy`, global CSS entry and where it's imported, Tailwind version and integration (`@tailwindcss/vite`
vs legacy `@astrojs/tailwind`), preprocessors, UI framework styling, Fonts API, `build.inlineStylesheets`, Stylelint/Prettier setup,
design-token source. `rg -n 'is:global|:global\(' src -g '*.astro'` for global leakage.

## Workflow A — Set up or restructure
1. Global layer (tokens → base → layouts → utilities) imported once in the base layout; component styles scoped in `.astro` files.
   Structure and methodology → `web-css-architecture`.
2. Tokens as CSS custom properties on `:root`/`[data-theme]`; islands consume the same variables.
3. Pick `scopedStyleStrategy` deliberately (`'where'` if global layers must override component styles easily).
4. Tailwind 4 via `astro add tailwind` when the team uses utilities; Fonts API variables mapped into the theme.
5. Lint: Stylelint for `.astro` (`stylelint-config-html` / postcss-html), Prettier with `prettier-plugin-astro`.
Deliver the folder tree, global entry, token file, one example component (`references/astro-styling.md`).

## Workflow B — Fix problems
- Parent styles don't apply to a child component → scoping works per component: pass `class` + `...rest`, or custom properties.
- Rendered Markdown unstyled → wrapper + `:global()` or Typography plugin.
- Wrong precedence → import order (layout first), strategy choice, cascade layers instead of `!important`.
- Tailwind classes missing after upgrade → legacy integration still installed, missing `@import "tailwindcss"`, file not imported.
- Responsive images not resizing → `image.responsiveStyles` off (and keep it off with Tailwind 4 — style yourself).
- Whitespace between inline elements changed after 7.0 → `compressHTML: 'jsx'`; add `{" "}` (not a CSS fix).

## Workflow C — Review styles
Check `references/astro-styling.md` smells plus the Do/Don't table in `web-css-architecture`; report with severity, `file:line`, fix
(`AS-STY-*` rule IDs).

## Hand-offs
Methodology, tokens, responsive strategies, resilient CSS → `web-css-architecture`. Fonts/CSS performance → `astro-performance`.
If a skill isn't installed, apply general CSS architecture practice.

## References
- `references/astro-styling.md` — scoping and strategies, global styles, class passing, precedence, tooling (Tailwind 4, Sass, PostCSS, Lightning CSS), islands/content styling, production behavior, smells.
