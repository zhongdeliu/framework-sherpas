# Angular Delivery Specifics

Framework-neutral CI/CD pipelines, hosting models, nginx/Docker/K8s templates, deployment strategies, GitOps and
observability live in the `web-delivery` skill. This file covers what changes for Angular.

## Build output & CI
- Application builder output: `dist/<app>/browser` (static) and `dist/<app>/server` (SSR). Dockerfile:
  `COPY --from=build /app/dist/<app>/browser /usr/share/nginx/html`; SSR → Node image running `dist/<app>/server/server.mjs`.
- Typecheck in CI: `npx tsc -p tsconfig.spec.json --noEmit` for specs only; app + templates are type-checked by `ng build` (`strictTemplates`).
- `npm run build -- --configuration production`; budgets in `angular.json` fail the build on `error` thresholds.

## Runtime configuration
Build once, promote the artifact: generate/mount `config.json` at container start (envsubst entrypoint) and load it with
`provideAppInitializer`. `environment.ts` + `fileReplacements` are build-time only and ship to the browser.

## Libraries
`ng build <lib>` (ng-packagr) → `npm publish` from `dist/<lib>` → tag `v<version>`; secondary entry points for tree-shaking.

## Deploy options
`ng deploy` builders (e.g. for Firebase, Azure, GitHub Pages) for simple hosting; CI-driven promotion for anything enterprise.
Artifacts: static assets, nginx or Node SSR image, MFE remote (`remoteEntry` / Angular Elements bundle), PWA, Capacitor/Ionic or Electron wrapper.

## Feature flags in Angular
A `FeatureFlagService` reading runtime flags (JSON config or OpenFeature SDK) → `canMatch` guards, a structural directive
for templates, provider switching for services.

## Release handling
- Keep old hashed chunks during rollout; catch `ChunkLoadError` (router navigation error) → reload prompt.
- Service worker: `SwUpdate` for version detection; `ngsw.json`/`ngsw-worker.js` served `no-cache`.

## Observability hooks
- Custom `ErrorHandler` → Sentry / Datadog RUM / App Insights; upload source maps to the tracker, not to prod.
- Correlation id via a functional interceptor, only for your own API origins:
```ts
export const correlationInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { 'X-Correlation-Id': crypto.randomUUID() } }));
```
