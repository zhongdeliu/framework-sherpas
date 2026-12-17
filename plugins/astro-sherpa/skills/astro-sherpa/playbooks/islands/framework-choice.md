# Framework Choice: `<script>`, Custom Elements or a UI Framework

## Ladder (stop at the first rung that works)
1. **No JS**: HTML + CSS (`<details>`, `:has()`, popover API, CSS scroll snap, native form validation).
2. **`<script>` in an `.astro` component**: toggles, small DOM behavior, analytics hooks.
3. **Custom element** (class extending `HTMLElement`, logic in `connectedCallback`): per-instance behavior in vanilla TS.
4. **Preact / Svelte / Solid island**: real component state, small runtime.
5. **React / Vue island**: when the team, design system or a needed library lives there.

## `<script>` processing rules
- A plain `<script>` (no attributes other than `src`) is processed: TypeScript, npm imports bundled, `type="module"`,
  deduplicated (once per page even if the component repeats), small scripts inlined.
- Any other attribute (or `is:inline`) skips processing: no TS, no imports, duplicated per component instance.
- `define:vars` on `<script>` implies `is:inline` — prefer `data-*` attributes to pass frontmatter values
  (`<my-el data-message={message}>` → `this.dataset.message`).
- Files in `public/` or CDN scripts: `<script is:inline src="/x.js">`.
- A processed script runs once per page; with `<ClientRouter />`, run setup in an `astro:page-load` listener.
- Scripts can't rely on framework-rendered DOM being present yet — use a custom element for that.

## Framework comparison (for islands)
| Framework | Integration | Pick when |
|---|---|---|
| Preact | `@astrojs/preact` | React-style API with a small runtime (signals available) |
| Svelte | `@astrojs/svelte` | compiled components, small output, simple local state |
| Solid | `@astrojs/solid-js` | fine-grained reactivity, very small runtime |
| React | `@astrojs/react` | team skills, design system or libraries are React |
| Vue | `@astrojs/vue` | team skills or design system are Vue |
| Alpine | `@astrojs/alpinejs` | sprinkles of behavior in markup |
Community integrations exist for other frameworks (see the integrations directory). React + Preact together need explicit
`include` config because both use JSX.

## Rules
- One primary island framework per site; a second only for a migration or a library that requires it.
- Only `.astro` files may mix frameworks; a `.jsx`/`.svelte` file uses one framework.
- Add frameworks with `npx astro add react` (configures the integration).
- Design-system components from a framework used as static markup (no directive) cost no JS — use that for visuals.
