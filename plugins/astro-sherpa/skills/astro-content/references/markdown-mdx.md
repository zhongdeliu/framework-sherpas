# Markdown, MDX and Markdown Processors

## Processor (`markdown.processor`, since 6.4)
| | Sätteri (default since 7.0) | unified |
|---|---|---|
| Install | built in; `@astrojs/markdown-satteri` only for options/plugins | `@astrojs/markdown-remark` |
| Config | `markdown: { processor: satteri({ features, mdastPlugins, hastPlugins }) }` | `markdown: { processor: unified({ remarkPlugins, rehypePlugins }) }` |
| Plugins | Sätteri plugins (mdast/hast) | the remark/rehype ecosystem; recma plugins for MDX |
| Pick when | new projects, build speed | you depend on existing remark/rehype plugins |
- Legacy top-level `markdown.remarkPlugins` / `rehypePlugins` / `remarkRehype` are deprecated (removal planned for Astro 8) and
  only work with `@astrojs/markdown-remark` installed. On upgrade to 7, projects with remark plugins must add `unified()` explicitly.
- Built-ins on both: GFM, smart punctuation, footnotes (configure per processor). Heading IDs (github-slugger) are added after
  your plugins; plugins that need them run after `satteriHeadingIdsPlugin()` / `rehypeHeadingIds`.
- Syntax highlighting: Shiki (v4 since 6.0) via `markdown.shikiConfig`; `<Code />` component for code in `.astro`.
- Frontmatter can be modified by plugins (`data.astro.frontmatter`) — reaches layouts and `remarkPluginFrontmatter` from `render()`.

## Markdown pages vs collections
- `src/pages/**/*.md` become routes and use a `layout` frontmatter key; include `<meta charset>` in that layout.
- Collection entries ignore `layout` — render with `render(entry)` inside a page/layout. Prefer collections for anything with
  structure (typed frontmatter, listing pages, references).
- Imported Markdown exports `frontmatter`, `Content`, `getHeadings()`, `rawContent()`, `compiledContent()`.

## MDX (`@astrojs/mdx`)
- `npx astro add mdx`; collections pick up `.mdx` via `glob({ pattern: '**/*.{md,mdx}' })`.
- Map Markdown elements to components: `export const components = { blockquote: Blockquote }` in the file, or
  `<Content components={{ h1: Heading }} />` at render time (import those components).
- Options: inherits `markdown` config (`extendMarkdownConfig: false` to opt out); `processor` per MDX; `optimize` (test
  interactive parts after enabling; list render-time components in `optimize.ignoreElementNames`).
- MDX uses MDX syntax, not Astro template syntax; `<Image>`/`<Picture>` work in MDX but not in `.md`.
- Hydrated islands inside MDX: import the component and add the directive in the MDX file itself — not through the `components` map.

## Content authoring rules
- Images next to content (`./cover.jpg` + `image()` in the schema) so they get optimized; `public/` only for files that need
  a stable URL.
- One collection per content type; references instead of duplicated author/category data.
- Keep Markdown portable: avoid processor-specific syntax unless the project committed to it.
