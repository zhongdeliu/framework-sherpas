# Server Islands (`server:defer`)

Render an Astro component on demand, separately from the page, so the page itself can stay static and cacheable.

```astro
---
import Avatar from '../components/Avatar.astro';
import GenericAvatar from '../components/GenericAvatar.astro';
---
<Avatar server:defer>
  <GenericAvatar slot="fallback" />
</Avatar>
```

## How it works
- At build, the component is replaced by a small script + the fallback slot. The browser fetches each island from its own route
  (under `/_server-islands/`) and swaps in the result; islands load independently and in parallel.
- Requires an adapter (even on an otherwise static site).
- Inside the island you can use everything an on-demand page can: `Astro.cookies`, sessions, headers, `Astro.cache`.

## Gotchas
- **Props** must be serializable (same list as client islands; no functions, no circular objects). They're encrypted into the
  query string of a GET request — cacheable with normal `Cache-Control`. Over 2048 bytes Astro switches to POST, which browsers
  don't cache → keep props to IDs and small values.
- **URL**: `Astro.url` / `Astro.request.url` point at the island route, not the page. Read the page URL from the `Referer`
  header (may be missing — guard it).
- **Encryption key**: a random key is generated per build. For rolling deploys, multiple regions, or CDN-cached pages built
  with an older key, set a stable `ASTRO_KEY` (generate with `astro create-key`) in the build environment.
- **Fallback**: size it like the real content to avoid layout shift; it's what crawlers and no-JS users see.
- Don't defer content that matters for SEO or LCP.

## When to use
| Use a server island | Use something else |
|---|---|
| per-user fragments on static pages (avatar, cart count, "recommended for you", geo price) | the whole page is per-user → on-demand page |
| slow data that shouldn't block the page HTML | interactive UI → client island (a server island can contain client islands) |
| keeping the page cacheable at the CDN while one part is personal | SEO-critical content → render in the page |
Caching: set `Cache-Control` (or `Astro.cache.set()` with a provider) inside the island for shared fragments; never cache
personalized fragments publicly.
