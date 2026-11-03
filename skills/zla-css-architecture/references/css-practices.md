# CSS / SCSS Practices

## Three pillars of maintainable CSS
1. **Building blocks** – Sass/SCSS, efficient selectors, BEM-style naming, classes not IDs, relative units.
2. **Orchestration** – a methodology/architecture that organizes blocks hierarchically (ITCSS, BEM, SMACSS…).
3. **Engineering principles** – SRP, DRY, open/closed applied to styles; that is what makes CSS solid.

## Sass in Angular
- SCSS is the default syntax (valid CSS is valid SCSS).
- Use the module system `@use` / `@forward`; legacy `@import` is deprecated.
- Keep nesting ≤ 3 levels. Avoid `&-suffix` concatenation (breaks source search for full class names).

## Do
- Lint with Stylelint (+ property order), run via lint-staged; Autoprefixer + Browserslist for prefixes.
- Design tokens / CSS custom properties for color, spacing, typography, radii, shadows, z-index.
- Modern layout primitives: Flexbox, Grid, `gap`. Logical properties (`margin-inline`, `padding-block`, `inset-inline`) for i18n/RTL.
- Relative units (`rem`, `em`, `%`, `fr`, viewport units); px only where justified.
- Container queries for component-level responsiveness; named/descriptive media queries for layout.
- Let content define size (padding, `max-width`) instead of fixed width/height.
- Parent controls child position/spacing; components don't set their own external margins.
- Separate global styles (reset, tokens, typography, utilities) from component-local styles.
- Multiple composable classes (`.box.warning`); group selectors that share declarations.
- Animate `transform` and `opacity` only; `will-change` as a last resort.
- Respect a11y preferences: visible focus, contrast, `prefers-reduced-motion`, `prefers-color-scheme`.
- Use a reset/normalize first. Prefer CSS over JS for visual behavior.
- Split/lazy-load non-critical CSS; remove unused CSS (PurgeCSS etc.); minify in build.
- Limit font files; optimize WebFont loading (`font-display`, preload critical fonts, subset).

## Don't
| Smell | Instead |
|---|---|
| Undoing styles (`.no-border { border: none }`) | Compose: base adds nothing that needs undoing |
| Magic numbers / brute force (random negative margins) | Fix the box model / layout |
| Qualified selectors (`div.header`, `a.button`) | `.header`, `.button` |
| Dangerous broad selectors (`div { … }`) | Scoped class selectors |
| Long chains (`body #c .x ul li`) | `.x__item` |
| Reactive `!important` | Fix specificity; `!important` only proactively (utilities, error states) |
| IDs as styling hooks | Classes |
| Loose names (`.user`, `.board`) | Purposeful, namespaced names (BEM) |
| Inline styles | Stylesheets / bindings to classes |
| Same key selector styled in many places | One source of truth per class |
| Shorthand that silently resets props | Longhand when precision matters |
| `::ng-deep` everywhere | Component APIs, CSS custom properties, `:host` context |

## UX & design system practices
- Start from user goals; define critical tasks, context and failure risks (lost session → form persistence, guards).
- Consistency via a design system: tokens, component library, style guide, pattern library.
  Angular Material (Material Design) or Angular CDK primitives for a custom design system.
- **Design all states**: loading, empty, error, offline, partial, disabled, permission-denied.
  `@defer` with `@placeholder` / `@loading` / `@error` structures this in templates.
- Accessibility by default: semantic HTML, keyboard nav, focus visible, contrast, labels; WCAG as baseline.
  CDK a11y: `FocusTrap`, `LiveAnnouncer`, `FocusMonitor`. Lighthouse + axe in CI.
- Reduce cognitive load: progressive disclosure, multi-step forms, clear microcopy.
- Immediate feedback: show progress within ~100 ms, prevent duplicate submits, actionable errors.
- Test under real conditions: slow network throttling, 200 % zoom, large datasets (CDK virtual scroll), assistive tech.
- Measure (CWV, funnels, error logs, usability sessions) and iterate; treat changes as hypotheses.
