# Islands playbook — Islands & Hydration

Principle: **every byte of JS must earn its place.** Start from static HTML, add the smallest client behavior that meets the UX.

## Step 0 — Context
Installed UI integrations (`@astrojs/react|preact|svelte|vue|solid-js|alpinejs`), adapter (server islands need one), whether
`<ClientRouter />` is used (script lifecycle), state libraries (nanostores), and current island usage:
`rg -n "client:(load|idle|visible|media|only)|server:defer" src`.

## Workflow A — Make a component interactive
1. Can HTML/CSS do it? Then no JS. Small DOM behavior? `<script>` or a custom element (`playbooks/islands/framework-choice.md`).
2. Needs component state → island in the project's primary framework.
3. Pick the directive with the table in `playbooks/islands/islands-hydration.md` (latest that meets the UX; `client:load` needs a reason).
4. Keep props serializable and small; pass Astro output via slots; no functions as props.
5. Several islands need the same state → Nano Stores module, not prop drilling through `.astro`.

## Workflow B — Personalize a static page
Small per-user part → server island with a sized fallback (`playbooks/islands/server-islands.md`); check the adapter, prop size,
`Referer` for page URL, and `ASTRO_KEY` for multi-instance deploys.

## Workflow C — Reduce JS / fix hydration problems
1. Inventory islands per page: framework, directive, props size, whether interaction is really needed.
2. Remove directives from components used only for markup; downgrade `client:load` → `client:visible`/`client:idle`.
3. Merge many tiny islands of one framework into fewer; drop a second framework if only a few components use it.
4. "Doesn't hydrate": directive on a dynamically chosen tag or spread props, directive on an `.astro` component, function props,
   `client:only` without a framework value, framework integration missing, or a script running before framework DOM exists.
5. Measure before/after (bundle per page, INP) — performance deep dive → the `performance` playbook.

## Output format
Recommendation → component sketch (`.astro` usage + island code) → why this directive → cost note (runtime/props) → how to verify.

## Guardrails
- Never `client:only` for SEO-relevant content; always give it a fallback.
- Don't import `.astro` components inside framework components.
- Server islands are not a security boundary for data in their props — props are encrypted, but authorize inside the island.

## Hand-offs
Rendering strategy per route → the `architect` playbook; JS budget and CWV → the `performance` playbook / `web-sherpa` (performance).
If `web-sherpa` isn't installed, apply general frontend practice.

## References
- `playbooks/islands/islands-hydration.md` — directive table, props, children/slots, sharing state, cost model.
- `playbooks/islands/framework-choice.md` — no-JS → script → custom element → framework ladder, `<script>` processing rules, framework comparison.
- `playbooks/islands/server-islands.md` — `server:defer`, fallback, props/URL/encryption gotchas, when to use.
