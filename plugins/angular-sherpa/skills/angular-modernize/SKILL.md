---
name: angular-modernize
description: Upgrade and modernize Angular codebases. Use for Angular major version upgrades (ng update, update guide, third-party compatibility) and migrations to modern idioms — NgModules to standalone, *ngIf/*ngFor to built-in control flow, constructor DI to inject(), @Input/@Output/@ViewChild to signal input()/output()/viewChild(), BehaviorSubject state to signals or SignalStore, OnPush and zoneless change detection, webpack to the esbuild application builder, HttpClientModule to provideHttpClient, ngClass/ngStyle to class/style bindings, @Injectable to @Service (v22), class guards/interceptors to functional, Karma to Vitest/Jest, Protractor/Cypress to Playwright, TSLint to ESLint — planned as safe incremental waves.
---

# angular-modernize — Upgrades & Migrations

Principle: framework upgrade first, then idiom waves; small PRs, automated schematics over hand edits, green tests between waves,
no behavior change mixed into migrations.

## Step 0 — Context (version-aware)
1. Installed versions: `@angular/core`, CLI, TS, RxJS, zone.js, Node; third-party Angular libs (Material, NgRx, Nx, ngx-*).
2. Available migrations: read `node_modules/@angular/core/schematics/collection.json` (generators) and `migrations.json` (ng update).
   Only propose what exists for this version; map features with `references/version-matrix.md`.
3. Current state metrics (baseline for progress):
```bash
rg -c "@NgModule\(" -g "*.ts" src | wc -l        # NgModule files
rg "\*ngIf|\*ngFor|\*ngSwitch" -g "*.html" src | wc -l
rg "@Input\(|@Output\(" -g "*.ts" src | wc -l
rg -l "@Component\(" -g "*.ts" src | xargs rg --files-without-match "ChangeDetectionStrategy.OnPush" | wc -l   # ≤v21: components without OnPush
rg -l "ChangeDetectionStrategy.(Eager|Default)" -g "*.ts" src | wc -l   # v22+: components opted out of OnPush
rg "zone.js" angular.json package.json
rg "\"builder\":" angular.json
```

## Workflow A — Major version upgrade
1. Confirm target and path (one major at a time); fetch/consult `https://angular.dev/update-guide?v=<from>.0-<to>.0`.
2. Check blockers: Node/TS requirements, third-party peer deps (`npm ls @angular/core`), deprecated APIs in use.
3. Run `npx ng update @angular/core@<n> @angular/cli@<n>` (+ Material/NgRx/etc.; Nx: `nx migrate`), commit tool output, then manual fixes in a separate commit.
4. Build, lint, test; summarize what changed and follow-ups. Ask before running commands that modify many files.

## Workflow B — Modernization plan
1. Baseline metrics + target state (`references/migration-playbook.md` → Done criteria).
2. Order waves by risk/value: builder → standalone → control flow → inject → signal inputs/outputs/queries → lazy routes →
   functional guards/interceptors + provideHttpClient → host metadata / class+style bindings / no CommonModule → OnPush (v22: drop `Eager`) → zoneless → state to signals → tests runner → E2E.
3. Per wave: command, expected diff size, manual follow-ups, verification, rollback.
4. Optionally write `MODERNIZATION.md` or an ADR with the plan and progress metrics.

## Workflow C — Execute a wave
Run the schematic (scoped with `--path` to a feature for big repos), review the diff for known pitfalls (generated `track` expressions,
`ngOnChanges` logic after signal-input migration, inheritance with `inject()`, templates needing `()` reads), build + test, report.
Manual waves (OnPush, zoneless, state): one feature at a time, with characterization tests first.

## Guardrails
- Never mix migrations with feature work or refactors.
- Don't mass-rename files to the v20 naming style without team agreement.
- Experimental APIs only when the team accepts the stability level (Signal Forms: stable on v22+, experimental on v21).

## References
- `references/migration-playbook.md` — discovery, upgrade steps, wave table with commands and notes, risk controls, done criteria.
- `references/version-matrix.md` — feature availability by version, deprecations, support policy.
