# Unit & Component Tests (Vitest + Container API)

Framework-neutral strategy (layers, proportions, coverage, mutation) lives in the `web-testing` skill.

## Vitest setup
```ts
// vitest.config.ts
/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';
export default getViteConfig(
  { test: { environment: 'node', include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts'] } },
  { site: 'https://example.com/' },          // optional Astro config overrides for tests (4.8+)
);
```
- `getViteConfig()` loads the project's Astro config, so virtual modules (`astro:content`, `astro:env`, `astro:actions`)
  and aliases resolve. Run `astro sync` first in CI if types are needed.
- Use a Vitest major that supports the installed Vite (Astro 6 → Vite 7 needed Vitest ≥ 3.2; Astro 7 → Vite 8: check the v7
  upgrade guide and Vitest's peer range).
- Framework island tests: the framework's Testing Library (`@testing-library/react|svelte|vue|preact`) with
  `environment: 'jsdom'` or `'happy-dom'` per test file (`// @vitest-environment jsdom`).

## Container API (`.astro` components) — experimental
```ts
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';
import Card from '../src/components/Card.astro';

test('renders title and slot', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Card, {
    props: { title: 'Hello' },
    slots: { default: 'Body text' },
  });
  expect(html).toContain('Hello');
  expect(html).toContain('Body text');
});
```
- Marked experimental: breaking changes possible even in minor/patch releases — pin and wrap it in one test helper.
- Options: `props`, `slots` (named keys match `<slot name>`), `request` (for `Astro.url`, headers, cookies), `params`, `locals`
  (typed `App.Locals`), `partial` (default `true`; `false` adds the doctype), `routeType: 'endpoint'` with `renderToResponse()`
  for endpoints (`request` with `method: 'POST'` hits the POST handler).
- `renderToResponse()` for status/headers; `renderComponent()` (7.3.5+) with `?container` imports returns HTML incl. inlined styles/scripts.
- Framework components inside `.astro`: load renderers —
  `const renderers = await loadRenderers([getContainerRenderer()]);` with `loadRenderers` from `astro:container` and
  `getContainerRenderer` from `@astrojs/react/container-renderer` (also preact, solid-js, svelte, vue, mdx). Importing
  `getContainerRenderer` from the package root is deprecated in 7.0.
- Assert behavior-relevant output (text, links, attributes, ARIA), not whole-HTML snapshots that break on whitespace changes.

## What to test where
| Unit | Test with |
|---|---|
| Pure helpers, data mappers, API clients in `lib/` | Vitest (node) |
| Zod schemas (collections, action inputs) | Vitest: `schema.safeParse(fixture)` for valid/invalid cases |
| Custom content loaders | Vitest with a fake `store`/`parseData`, or a build in CI (schemas fail the build) |
| `.astro` components with logic (conditional markup, formatting) | Container API |
| Endpoints | Container API `renderToResponse` with `routeType: 'endpoint'` |
| Actions | keep handlers thin; unit-test the domain function; cover the action wiring + authz end to end |
| Middleware | extract logic into functions and unit-test; verify the composed pipeline in E2E |
| Interactive islands | framework Testing Library (state, events) + one E2E hydration check per key island |
