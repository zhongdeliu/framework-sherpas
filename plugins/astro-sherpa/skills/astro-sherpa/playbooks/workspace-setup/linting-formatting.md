# Linting & Formatting `.astro` Files

## ESLint (`eslint-plugin-astro`, community plugin by ota-meshi)
```bash
npm install --save-dev eslint eslint-plugin-astro typescript-eslint
npm install --save-dev eslint-plugin-jsx-a11y      # for the a11y configs
```
```js
// eslint.config.mjs  (the plugin is ESM-only)
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintPluginAstro from 'eslint-plugin-astro';

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  ...eslintPluginAstro.configs['jsx-a11y-recommended'],
  {
    rules: {
      'astro/no-set-html-directive': 'error',     // AS-SEC-01
    },
  },
  { ignores: ['dist/', '.astro/', '.vercel/', '.netlify/'] },
];
```
- Configs: `base`, `recommended`, `jsx-a11y-recommended`, `jsx-a11y-strict` (`all` only for experiments).
- Typed linting in `.astro`: `languageOptions.parserOptions.project` pointing at a `tsconfig.eslint.json` that extends the main
  tsconfig; add a small `jsx.d.ts` (`import "astro/astro-jsx"` + a global `JSX.Element` type) when no JSX framework is installed.
- Recent versions require ESLint 10 and a current Node LTS — check the plugin README for the exact ranges; minors can change
  shared configs, so pin with `~`.
- Framework islands: add the framework's ESLint plugin for its file types (React hooks, Vue, Svelte).
- VS Code: ESLint extension with `"eslint.validate": [..., "astro"]`.

## Prettier
```bash
npm install --save-dev --save-exact prettier prettier-plugin-astro
```
```json
{
  "plugins": ["prettier-plugin-astro"],
  "overrides": [{ "files": "*.astro", "options": { "parser": "astro" } }]
}
```
With Tailwind add `"prettier-plugin-tailwindcss"` as the **last** plugin. The VS Code Astro extension formats with Prettier too.

## Stylelint
`stylelint-config-html` (postcss-html) so Stylelint understands `<style>` blocks in `.astro` files; combine with
`stylelint-config-standard(-scss)` as in `web-sherpa` (tooling).

## Biome
Experimental `.astro` support covers only the frontmatter — fine for TS formatting/linting, not a full replacement for
`eslint-plugin-astro` + Prettier on templates.

## lint-staged
```json
{ "*.{astro,ts,tsx,js,mjs}": ["eslint --fix", "prettier --write"], "*.{css,scss,md,mdx,json}": ["prettier --write"] }
```
