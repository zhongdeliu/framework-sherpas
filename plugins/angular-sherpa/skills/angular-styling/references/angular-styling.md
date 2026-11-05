# Angular Styling Specifics

Framework-neutral methodologies (BEM/ITCSS/CUBE…), global layer structure, tokens/theming, responsive strategies, resilient CSS,
the Do/Don't table and UX practices live in the `web-css-architecture` skill. This file covers Angular.

## Encapsulation
- Emulated encapsulation (default) scopes component styles — BEM inside components is optional but keeps names searchable.
- With `ViewEncapsulation.None` (or global styles) a strict methodology is **mandatory**.
- `ViewEncapsulation.ShadowDom` for real isolation (Angular Elements widgets); global CSS and host fonts don't apply inside.
- CSS Modules / styled-components / CSS-in-JS: not idiomatic in Angular (encapsulation covers scoping).

## `::ng-deep` and its alternatives
The Angular team discourages new `::ng-deep` use, and an unscoped `::ng-deep` rule turns global once the component renders. Instead:
- Expose CSS custom properties (`--card-padding`) and component inputs as the theming API.
- `:host`, `:host(.modifier)`, `:host-context(.theme-dark)` for self-styling.
- Angular Material's theming/token APIs (system variables, component override mixins) instead of piercing Material internals.
If `::ng-deep` is unavoidable (third-party internals), scope it under `:host` and leave a comment why.

## Build configuration
- `angular.json`: `inlineStyleLanguage: scss`, global `styles` entry, `stylePreprocessorOptions.includePaths` so components can `@use 'tokens'`.
- Component styles live next to components (`user-profile.scss`, or `*.component.scss` in suffix-style repos).
- `anyComponentStyle` budget (CLI default 4 kB warning / 8 kB error) keeps component CSS small.

## Angular helpers for generic patterns
| Pattern | Angular tool |
|---|---|
| Responsive behavior changes in TS | CDK `BreakpointObserver` (not for layout) |
| Responsive / LCP images | `NgOptimizedImage` (`ngSrc`, `priority`, automatic srcset, CDN loaders) |
| Virtualized long lists | CDK `CdkVirtualScrollViewport` |
| Loading/empty/error states | `@defer` with `@placeholder` / `@loading` / `@error` |
| Focus management, announcements | CDK a11y: `FocusTrap`, `LiveAnnouncer`, `FocusMonitor` |
| Design system base | Angular Material (Material Design) or CDK / Angular Aria primitives for a custom system |
| Motion | native CSS with `animate.enter` / `animate.leave` (v20.2+) over the deprecated `@angular/animations` |
