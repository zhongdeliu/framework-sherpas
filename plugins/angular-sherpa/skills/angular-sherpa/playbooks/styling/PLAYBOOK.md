# Styling playbook — Styling Architecture

## Step 0 — Context
`angular.json` style config (`inlineStyleLanguage`, `styles`, `stylePreprocessorOptions.includePaths`), UI library (Angular Material
theming, PrimeNG, Tailwind), global style folder, encapsulation usage (`rg "ViewEncapsulation.None|::ng-deep"`), Stylelint config,
design-system/tokens source (Figma tokens, Style Dictionary).

## Workflow A — Set up or restructure styles
1. Global layer structure (tokens → utilities → base → layouts → themes → vendor) with `@use`/`@forward`; component styles co-located.
2. Tokens as CSS custom properties (+ Sass maps if needed) for color, spacing, typography, radii, shadows, z-index; light/dark themes by
   swapping custom properties (`:root`, `[data-theme]`, `prefers-color-scheme`).
3. Methodology: BEM inside components (or utility-first consistently); ITCSS ordering / cascade layers for globals.
4. Component theming API: expose CSS custom properties and inputs instead of letting consumers pierce with `::ng-deep`.
5. Stylelint + property order + Prettier; lint-staged.
Deliver folder tree, `styles.scss` entry, token file, one example component.

## Workflow B — Fix problems
- Specificity/`!important` wars → flatten selectors, classes only, cascade layers, remove undo-styles.
- `::ng-deep` sprawl → custom properties, `:host`/`:host-context`, component inputs, Material's theming/token APIs.
- Layout bugs → Grid/Flex/`gap`, content-driven sizing, parent-owned spacing, `min-width: 0` in flex children.
- Responsiveness → mobile-first queries, container queries for components, fluid type with `clamp()`, `BreakpointObserver` only for behavior.
- CLS/media → `NgOptimizedImage`, dimensions/aspect-ratio, sized placeholders.
- A11y → focus-visible styles, contrast, reduced motion, logical properties for RTL.

## Workflow C — Review styles
Check against the Do/Don't table and architecture rules in `web-sherpa` (css-architecture) plus `playbooks/styling/angular-styling.md`;
report like review playbook (severity, `file:line`, fix).

## Hand-offs
Methodologies, global layer structure, tokens/theming, responsive strategies, resilient CSS and the Do/Don't table →
`web-sherpa` (css-architecture). If `web-sherpa` isn't installed, apply general CSS architecture practice.

## References
- `playbooks/styling/angular-styling.md` — encapsulation, `::ng-deep` alternatives, `angular.json` style config, Angular helpers (CDK, `NgOptimizedImage`, `@defer` states, `animate.*`).
