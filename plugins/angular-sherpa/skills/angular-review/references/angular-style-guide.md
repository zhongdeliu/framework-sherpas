# Angular Style Guide (condensed, version-aware)

Default rule: **consistency within the file/feature beats any individual rule.** If the project has
its own established convention, follow it and only flag inconsistency.

## Naming
| Item | Convention |
|---|---|
| Files | kebab-case; v20+ default without type suffix (`hero-list.ts`), older repos `hero-list.component.ts` — see v20 note below |
| Classes | PascalCase, symbol name matches file name |
| Component selector | kebab-case element with app/feature prefix (`admin-users`) |
| Directive selector | camelCase attribute with prefix (`[appHighlightOnFocus]`) |
| Pipe | class `FullNamePipe`, name string lowerCamelCase (`fullName`), no dashes |
| Constants | `const` + lowerCamelCase for most values (`heroRoutes`); `CONSTANT_CASE` is fine for true module-level constants (Google TS style) |
| Interfaces | PascalCase, **no `I` prefix**; interfaces for data models, classes for services/declarables |
| Members | lowerCamelCase, no `_` prefix for private members |
| Outputs | no `on` prefix (`saved`, not `onSaved`) |
| Event handlers | name by action (`saveUserData()`), not trigger (`handleClick()`) |
| Unit tests | same name as subject + `.spec.ts`; E2E specs named after the feature |
| NgModules (legacy) | `*Module` / `*RoutingModule`, `*-routing.module.ts` |
| Bootstrap | `src/main.ts` with error handling around `bootstrapApplication` |

### Version note (Angular v20+ official style guide)
Angular v20's revised style guide and CLI drop type suffixes by default (`user-profile.ts`, class `UserProfile`),
prefer `inject()` over constructor injection, and prefer the `host` metadata object over
`@HostBinding`/`@HostListener`. Pre-v20 guidance and most existing codebases use suffixes and decorators.
Official default for new code: suffix-less names, `inject()`, `host: {}`.
→ Detect what the repo does (check `angular.json` schematics defaults and existing files). An established repo convention
wins — flag *mixing* within a feature, and recommend the official default only for new repos or agreed migrations.

## Coding conventions
- Imports: third-party, blank line, application; alphabetized; path aliases over deep relatives.
- Comments only for non-obvious constraints, trade-offs, spec links.
- Member order: injected deps → inputs → outputs → queries → other properties → lifecycle hooks → methods.

## Application structure
- One concept per file; names make the content obvious; split a folder when it becomes hard to navigate.
- Folders by feature, not by type. No top-level `components/`, `services/` for unrelated code.
- Component with several files (`.ts/.html/.scss/.spec.ts`) gets its own folder.
- Feature folders are route-oriented and lazy-loadable.
- Shared: standalone direct imports / shared entry points; `SharedModule` only in NgModule codebases.

## Components
- Rendering + interaction only; business logic and data access go to services.
- Prefer separate template/style files for non-trivial components (inline is fine for tiny ones — team choice).
- Inputs/outputs: `input()`, `input.required()`, `output()`, `model()` in modern code; decorators in legacy code.
- `protected` for template-only members; `readonly` for inputs, outputs, queries, models.
- Keep template expressions trivial; derive with `computed()` / pure pipes.
- `[class.x]` / `[style.prop]` over `ngClass` / `ngStyle`.
- Lifecycle hooks are thin and delegate to named methods.
- `ChangeDetectionStrategy.OnPush` by default.

## Directives
- Attribute directives for behavior/presentation without a template; one behavior each, side-effect free.
- Host interactions via `host: {}` metadata (official recommendation; `@HostListener`/`@HostBinding` exist for backwards compatibility).

## Services
- `*Service` suffix (or v20 suffix-less naming, consistently).
- Single responsibility; split when it grows beyond its purpose.
- Data services own HTTP, storage, caching; components never call `HttpClient` directly.
- Scope: `providedIn: 'root'` for app-wide; route/component providers for isolation or private services.
- Swappable implementations via abstract-class tokens or `InjectionToken`.
