# TypeScript Practices (baseline for Angular projects)

## Compiler configuration
- `strict: true` is non-negotiable for new projects. Also enable:
  `forceConsistentCasingInFileNames`, `noImplicitReturns`, `noUnusedLocals`,
  `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`.
- Legacy codebases: introduce strictness flag by flag, in this order:
  `noImplicitAny` → `strictNullChecks` → `noImplicitThis` → `alwaysStrict` → full `strict`.
  Fix each wave in its own PR.
- Angular-specific: `strictTemplates`, `strictInjectionParameters`, `strictInputAccessModifiers`
  in `angularCompilerOptions` (see `angular-workspace.md`).
- Use path aliases (`paths` in tsconfig, e.g. `@app/core/*`, `@shared/*`) instead of deep `../../../` imports.

## Typing rules
Rules marked *(team choice)* go beyond the Google TypeScript style guide — agree on them, don't impose them.

| Rule | Why |
|---|---|
| No `any`; use `unknown` for external/untrusted data, then narrow | Keeps type safety at boundaries |
| *(team choice)* Explicit return types on exported functions and public APIs | Stable contracts, faster compile errors |
| Never `const enum`; plain `enum` is fine — *(team choice)* literal unions for closed string sets | Unions are simpler and serializable |
| `interface` for object shapes/public contracts; `type` for unions, intersections, mapped types | Clear intent |
| Narrow with `typeof`, `instanceof`, `in`, custom guards (`x is T`) | Runtime and compile-time agree |
| Avoid non-null assertion `!` as a habit; prefer `?.`, `??`, explicit checks | `!` hides real runtime bugs |
| Exhaustive `switch` on unions: `default` branch with a `never` check | Refactors fail at compile time |
| `satisfies` + `as const` for config objects / lookup tables | Shape-checked without widening or casting |
| Utility types (`Partial`, `Readonly`, `Pick`, `Record`…) | Less hand-written duplication |
| Validate runtime input at boundaries (Zod, Valibot, io-ts) | Types vanish at runtime |
| `readonly` for config, DTOs, members that must not change | Predictability, immutability |

## Clean-code heuristics (review prompts, not hard rules)
- Functions short and single-purpose; enforce with a complexity lint rule (e.g. `sonarjs/cognitive-complexity`) rather than line counts.
- Many parameters (≈4+) → options object.
- No boolean flag parameters → split into two functions.
- Booleans named `is*` / `has*` / `can*` / `should*`.
- Names reveal intent (`canCheckout()` > `checkFlags()`); English only.
- No magic numbers → named constants (`no-magic-numbers` lint rule).
- Avoid deep nesting; prefer early returns. Replace long `if` chains with polymorphism / lookup maps.
- Prefer pure functions, immutable updates, centralized side effects.
- Throw `Error` (or subclasses), never strings/objects.
- `async/await`/Promises over callbacks; Observables where streams/cancellation matter.
- `const` by default, `let` when reassigned, never `var`. `===` always.
- Template literals over concatenation; spread/destructuring over manual copying; default parameters.
- `switch` always has a `default` (use it for the exhaustive `never` check).
- Comments explain *why*, not *what*. Delete dead and commented-out code.
- Never: `eval`, `with`, prototype mutation of natives, string arguments to `setTimeout`.
- Imports: third-party group, blank line, app group; alphabetical where practical; use aliases.
- Iterate with `for…of` or array methods (`map/filter`) — whichever reads clearer; avoid `forEach` with side effects and
  `for…in` on arrays.
- Don't trust any input (forms, URL params, DOM-derived values, API responses).

## CI gates
Typecheck, lint, unit/integration tests and bundle budgets run on every PR; failures block merge.
