# Client Islands & Hydration

`.astro` components render to HTML with no client runtime. A framework component also renders to plain HTML unless it gets a
`client:*` directive — then it becomes an island that hydrates on its own.

## Directive decision table
| Directive | Hydrates | Use for | Avoid when |
|---|---|---|---|
| none | never (static HTML) | framework components used only for markup | it needs interaction |
| `client:visible` | when it (or `rootMargin` around it) enters the viewport — `client:visible={{ rootMargin: '200px' }}` | below-the-fold widgets, carousels, comments | it's above the fold and must react on first input |
| `client:idle` | after load + `requestIdleCallback` (`client:idle={{ timeout: 500 }}` caps the wait) | non-critical widgets above the fold | the user interacts immediately |
| `client:media="(max-width: 50em)"` | when the media query matches | mobile-only menus, desktop-only panels | CSS already hides it → `client:visible` |
| `client:load` | immediately | critical interactive UI the user hits first (search box, primary nav toggle) | anything else — it's the most expensive |
| `client:only="react"` | client-only, no server HTML | browser-only widgets (maps, editors reading `window`) | SEO-relevant content; needs a framework value: `react`, `preact`, `svelte`, `vue`, `solid-js` |
Rules: pick the latest directive that still meets the UX; give `client:only` a `slot="fallback"` placeholder with the right size (CLS).
Directives only work on framework components imported directly into a `.astro` file — not on dynamic tags, spread props, or
components passed via MDX's `components` prop. Hydrating an `.astro` component is an error.

## Props
- Must be serializable: plain objects, arrays, strings, numbers, `Date`, `Map`, `Set`, `URL`, `RegExp`, `BigInt`, typed arrays.
- **No functions** to hydrated components (event handlers, render props) — wire behavior inside the island or via shared state.
- Keep props small: they are serialized into the HTML for every island instance.

## Children & slots
- React/Preact/Solid receive children as `children` and named slots as camelCased props (`slot="social-links"` → `socialLinks`).
- Svelte/Vue use `<slot />` / `<slot name="social-links" />`.
- Framework components can't import `.astro` components; pass Astro output in through slots from the `.astro` parent.
- Islands can nest inside other framework components (even across frameworks) when composed in an `.astro` file.

## Sharing state between islands
- Islands are isolated; share state with **Nano Stores** (`nanostores` + `@nanostores/react|preact|vue|solid`; Svelte uses `$store`).
  `atom()` for single values, `map()` + `setKey()` for objects; read with `useStore()`, write with `.set()`; use `.get()` in event
  handlers that don't need re-renders.
- You can't pass a store as a prop, subscribe from `.astro` files, or meaningfully write stores in server frontmatter.
- Alternatives: framework-native stores/signals in a shared module, custom DOM events.

## Cost model
- Each framework's runtime ships once per page that uses it; mixing React and Svelte on one page pays twice.
- Every island adds a script + serialized props. Ten small islands of the same framework can be worse than one larger island.
- Count islands per page and their directives in reviews: `rg -c "client:(load|idle|visible|media|only)" src`.
