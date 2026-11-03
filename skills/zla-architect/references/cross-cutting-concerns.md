# Cross-Cutting Concerns

## Dependency injection
- `inject()` (modern) or constructor injection; resolved from nearest injector.
- Depend on abstractions: abstract class as token (exists at runtime) or `InjectionToken<T>`.
  `{ provide: Logger, useClass: ConsoleLogger }` — swap per environment/feature/test.
- Scopes: `providedIn: 'root'` (app singleton) · route `providers` (lazy boundary) · component `providers` (subtree).
- Use `provideX()` functions for library/feature setup in standalone apps.

## Routing
- Lazy load features: `loadChildren: () => import('./admin/admin.routes')` / `loadComponent`.
- Guards: `canMatch` (prevent loading), `canActivate`, `canActivateChild`, `canDeactivate` (unsaved changes).
- Resolvers sparingly (they block navigation); prefer loading in component with loading state.
- Wildcard `**` → not-found page (or redirect). `withComponentInputBinding()` to bind params to inputs.
- Route-level `title`, `data`, providers.

## Authentication & authorization
| Pattern | Notes |
|---|---|
| OIDC / OAuth 2.0 (Authorization Code + PKCE) | Enterprise default (Keycloak, Entra ID, Auth0). Libs: angular-oauth2-oidc, angular-auth-oidc-client |
| Session cookie (HttpOnly, Secure, SameSite) | Strongest token protection; needs same-site API or CORS + XSRF handling |
| JWT bearer | Common; attach via interceptor. `localStorage` tokens are readable by any XSS — prefer in-memory tokens + refresh via HttpOnly cookie, or a BFF |
Authorization layers: route guards (`canMatch`/`canActivate` by role/permission) → UI checks (structural
directive / pipe, e.g. ngx-permissions) → **API enforcement (the only real security boundary)**.

## Error handling architecture
1. **Global**: custom `ErrorHandler` → log to Sentry/Datadog/App Insights, show generic message.
2. **Interceptor**: 401 → refresh/redirect, 403 → forbidden page, 5xx/network → retry (idempotent only) + toast.
3. **Service**: `catchError` → map to domain error types.
4. **Component**: inline messages / fallback UI / `@defer @error`.
Distinguish **expected** errors (validation, business rule, 404 → friendly message) from **unexpected**
(5xx, network, exceptions → log + generic message). Upload source maps to the error tracker.

## Internationalization
| | Built-in `@angular/localize` | Runtime (ngx-translate, Transloco) |
|---|---|---|
| Mechanism | compile-time, one build per locale | load JSON at runtime |
| Runtime cost | none | small bundle + runtime |
| Language switch | reload to other build | instant |
| Fit | locale fixed at deployment | runtime switching is a requirement |
Use ICU syntax for plurals/gender/select. Logical CSS properties + CDK `bidi` for RTL.

## Accessibility
WCAG as baseline: semantic HTML, labels, contrast, visible focus, keyboard support, accessible forms,
meaningful link text, alt text, heading order, ARIA only when native semantics are insufficient.
Angular Aria (headless WAI-ARIA directives) and CDK a11y (FocusTrap, LiveAnnouncer, FocusMonitor).
Treat `prefers-reduced-motion`, keyboard-only flows and screen-reader announcements as normal work.

## Animations
CSS transitions/keyframes first; `animate.enter`/`animate.leave` (v20.2+) for elements entering/leaving the DOM.
`@angular/animations` is deprecated (removal planned for v23) — no new usage. Route transitions: router
`withViewTransitions()` (View Transitions API) + global CSS. Respect `prefers-reduced-motion`.

## Analytics
Track selected actions centrally (NgRx effects / a dedicated analytics service listening to router + domain
events), not scattered in components. Use Beacon API for flush on unload. Consent first.

## SEO (public routes)
SSR or prerender per route, hydration, `Title`/`Meta` per route, JSON-LD structured data, canonical URLs,
`sitemap.xml`, `robots.txt`. Serve meaningful HTML in the first response.

## PWA
`ng add @angular/pwa`: Angular service worker, `manifest.webmanifest`, `ngsw-config.json` (asset groups,
data groups with freshness/performance strategies), `SwUpdate` for version prompts.

## WebMCP (emerging)
Expose app capabilities as structured tools for in-browser AI agents. The browser API and Angular's integration are
experimental (v22 ships experimental, component-scoped helpers that unregister on destroy) — check angular.dev before use.
Use unique tool names, validate inputs inside `execute`, never expose actions the user couldn't perform themselves.

## CDK primitives
a11y, overlay, portal, scrolling (virtual scroll), drag-drop, table, tree, menu, bidi, observers, layout
(BreakpointObserver), testing (component harnesses). Use CDK for custom design systems without Material styling.

## Web Components / Angular Elements
- Angular Elements (`createCustomElement`) to embed Angular in CMS/legacy/other frameworks or MFEs.
  Cost: each element carries Angular runtime unless shared; watch bundle size.
- Widget design rules:
  - Define the host contract up front: inputs/attributes, emitted `CustomEvent`s, what the host provides (token, config,
    locale, error tracking, CSP) — document and version it.
  - Root component `ViewEncapsulation.ShadowDom` for style isolation; import design-system styles once inside the shadow root;
    plan fonts and theming (host CSS doesn't cross the shadow boundary, CSS custom properties do).
  - Prefer OnPush → zoneless: zone.js loaded by a widget patches the host page and every other widget on it.
  - No routing inside a widget unless it owns the URL; use `@defer` for code splitting.
  - Must survive repeated create/destroy: no per-instance state in root singletons, all subscriptions torn down.
  - Fail soft: catch bootstrap/config errors and render a fallback instead of breaking the host.
- Lit for framework-agnostic design-system primitives consumed by many stacks.
- Shared component libraries: semver, private registry, documented inputs/events/a11y/theming tokens,
  changelog + migration notes, visual + contract tests.
