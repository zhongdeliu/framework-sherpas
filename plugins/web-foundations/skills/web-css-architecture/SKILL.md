---
name: web-css-architecture
description: Framework-agnostic CSS/SCSS architecture. Use to choose a methodology (BEM, ITCSS, SMACSS, CUBE CSS, utility-first/Tailwind), structure global layers and cascade layers, set up design tokens and theming with CSS custom properties, fix specificity wars and override sprawl, build responsive/mobile-first and container-query layouts, responsive media, perceived-responsiveness patterns, defensive/resilient CSS, accessibility in styles, or review stylesheet quality. Framework skills (angular-styling, astro-styling) hand off here for the generic parts.
---

# web-css-architecture — CSS Architecture Foundations

## Step 0 — Context
Preprocessor (Sass/PostCSS/plain), utility framework (Tailwind), UI library, global style folder, how the framework scopes component
styles (framework skill knows), Stylelint config, design-token source (Figma tokens, Style Dictionary).

## Workflow A — Set up or restructure styles
1. Global layer structure (tokens → utilities → base → layouts → themes → vendor) with `@use`/`@forward` or cascade layers; component styles co-located.
2. Tokens as CSS custom properties for color, spacing, typography, radii, shadows, z-index; light/dark by swapping custom
   properties (`:root`, `[data-theme]`, `prefers-color-scheme`).
3. Methodology: BEM for unscoped styles (or utility-first consistently); ITCSS ordering / cascade layers for globals.
4. Component theming API: CSS custom properties and inputs instead of piercing overrides from outside.
5. Stylelint + property order + Prettier; lint-staged.
Deliver folder tree, entry stylesheet, token file, one example component.

## Workflow B — Fix problems
- Specificity/`!important` wars → flatten selectors, classes only, cascade layers, remove undo-styles.
- Override sprawl → custom properties, host/context selectors, component inputs.
- Layout bugs → Grid/Flex/`gap`, content-driven sizing, parent-owned spacing, `min-width: 0` in flex children.
- Responsiveness → mobile-first queries, container queries for components, fluid type with `clamp()`.
- CLS/media → dimensions/aspect-ratio, sized placeholders, the framework's image component.
- A11y → focus-visible styles, contrast, reduced motion, logical properties for RTL.

## Workflow C — Review styles
Check against the Do/Don't table in `references/css-practices.md` and the rules in `references/css-architecture.md`;
report severity, `file:line`, fix.

## References
- `references/css-architecture.md` — methodologies, styling patterns, global structure, responsive strategies, media, perceived responsiveness, resilient CSS.
- `references/css-practices.md` — three pillars, Sass rules, Do/Don't table, UX & design-system practices.
