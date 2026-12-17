# Migrating to Astro

Official guides exist at docs.astro.build/en/guides/migrate-to-astro/from-<tool>/ for create-react-app, Docusaurus, Eleventy, Gatsby,
GitBook, Gridsome, Hugo, Jekyll, Next.js, NuxtJS, Pelican, SvelteKit, VuePress and WordPress (several are short stubs).

## Fit check first
Content-driven sites (marketing, docs, blogs, catalogs, portals) migrate well. Logged-in, app-like products with dense client
state usually shouldn't move wholesale — keep the app, move the public/content part (run the `architect` playbook's fit check).

## General approach
1. **Inventory**: routes (export a URL list or sitemap), content sources (Markdown, CMS, data files), components, global CSS,
   client-side behavior, redirects, SEO metadata, analytics, forms.
2. **Scaffold** with `create astro` (+ the old UI framework via `--add react|vue|svelte` so components can be reused), strict tsconfig.
3. **Content**: move Markdown/MDX into collections with schemas; CMS data through loaders; keep URLs identical (or add `redirects`).
4. **Layouts & pages**: rebuild layouts as `.astro`; pages become thin `.astro` routes; dynamic routes via `getStaticPaths()`.
5. **Components**: reuse framework components as-is first — rendered without a directive they cost no JS; add `client:*` only
   where interaction is needed; convert static components to `.astro` over time.
6. **Styling**: keep the existing CSS/Tailwind; import global CSS in the base layout.
7. **State**: replace app-wide providers/context with per-island state or Nano Stores.
8. **Server needs**: API routes → endpoints or actions; SSR pages → `prerender = false` with an adapter.
9. **Verify**: URL parity (diff old sitemap vs new), redirects, SEO tags, Lighthouse, a11y, analytics events.

## Tool-specific hints
| From | Watch out for |
|---|---|
| Gatsby | GraphQL data layer → collections/loaders; `gatsby-image` → `<Image>`; plugins → integrations or remark plugins |
| Next.js (pages/app router) | `getStaticProps`/`generateStaticParams` → `getStaticPaths`; `next/image` → `<Image>`; API routes → endpoints/actions; client-heavy pages may stay React islands |
| Docusaurus / VuePress / GitBook | move to **Starlight** (sidebar, search, i18n); MDX components need review; keep doc URLs stable |
| Jekyll / Hugo / Eleventy / Pelican | front matter → collection schemas; Liquid/Go/Nunjucks templates → `.astro` layouts; shortcodes → MDX components |
| WordPress | export content (WXR/REST) into Markdown or keep WordPress headless behind a loader; preserve permalinks |
| SvelteKit / Nuxt | reuse components as islands; server routes → endpoints/actions; layouts → `.astro` |
| create-react-app | split the SPA: content pages prerendered, interactive parts as islands; client routing → MPA links (+ optional `<ClientRouter />`) |
