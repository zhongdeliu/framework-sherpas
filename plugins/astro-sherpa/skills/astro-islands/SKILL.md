---
name: astro-islands
description: Astro islands architecture expert. Use to choose client directives (client:load, client:idle, client:visible, client:media, client:only), decide between plain HTML, a <script>, a custom element or a UI framework island (React, Preact, Svelte, Solid, Vue, Alpine), pass props and slots to framework components, share state between islands (Nano Stores), design server islands (server:defer, fallback, ASTRO_KEY), reduce hydration cost and JS per page, or debug islands that don't hydrate.
---

# astro-islands — Islands & Hydration

Principle: **every byte of JS must earn its place.** Start from static HTML, add the smallest client behavior that meets the UX.

## Step 0 — Context
Installed UI integrations (`@astrojs/react|preact|svelte|vue|solid-js|alpinejs`), adapter (server islands need one), whether
`<ClientRouter />` is used (script lifecycle), state libraries (nanostores), and current island usage:
`rg -n "client:(load|idle|visible|media|only)|server:defer" src`.

## Workflow A — Make a component interactive
1. Can HTML/CSS do it? Then no JS. Small DOM behavior? `<script>` or a custom element (`references/framework-choice.md`).
2. Needs component state → island in the project's primary framework.
3. Pick the directive with the table in `references/islands-hydration.md` (latest that meets the UX; `client:load` needs a reason).
4. Keep props serializable and small; pass Astro output via slots; no functions as props.
5. Several islands need the same state → Nano Stores module, not prop drilling through `.astro`.

## Workflow B — Personalize a static page
Small per-user part → server island with a sized fallback (`references/server-islands.md`); check the adapter, prop size,
`Referer` for page URL, and `ASTRO_KEY` for multi-instance deploys.

## Workflow C — Reduce JS / fix hydration problems
1. Inventory islands per page: framework, directive, props size, whether interaction is really needed.
2. Remove directives from components used only for markup; downgrade `client:load` → `client:visible`/`client:idle`.
3. Merge many tiny islands of one framework into fewer; drop a second framework if only a few components use it.
4. "Doesn't hydrate": directive on a dynamically chosen tag or spread props, directive on an `.astro` component, function props,
   `client:only` without a framework value, framework integration missing, or a script running before framework DOM exists.
5. Measure before/after (bundle per page, INP) — performance deep dive → `astro-performance`.

## Output format
Recommendation → component sketch (`.astro` usage + island code) → why this directive → cost note (runtime/props) → how to verify.

## Guardrails
- Never `client:only` for SEO-relevant content; always give it a fallback.
- Don't import `.astro` components inside framework components.
- Server islands are not a security boundary for data in their props — props are encrypted, but authorize inside the island.

## Hand-offs
Rendering strategy per route → `astro-architect`; JS budget and CWV → `astro-performance` / `web-performance`.
If a skill isn't installed, apply general frontend practice.

## References
- `references/islands-hydration.md` — directive table, props, children/slots, sharing state, cost model.
- `references/framework-choice.md` — no-JS → script → custom element → framework ladder, `<script>` processing rules, framework comparison.
- `references/server-islands.md` — `server:defer`, fallback, props/URL/encryption gotchas, when to use.
