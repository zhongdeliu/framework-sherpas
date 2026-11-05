# Endpoints & Actions

## On-demand basics
- Default is prerender-everything. Any on-demand route (`export const prerender = false`, or `output: 'server'`) needs an adapter.
- Request/response in pages: `Astro.request` (standard Request), `Astro.cookies` (`get/set/has/delete`), `Astro.response.status`/
  `.headers`, `return Astro.redirect('/x', 302)`, `return Astro.rewrite('/404')`, or return a `Response`.
- HTML streams in order: set headers, cookies and redirects **in the page frontmatter**, never inside child components/layouts.

## Endpoints (`src/pages/**/*.ts`)
```ts
import type { APIRoute } from 'astro';
export const prerender = false;                       // static mode only: make it on-demand
export const GET = (async ({ params, request, locals, cookies, url }) => {
  return Response.json({ id: params.id });
}) satisfies APIRoute;
export const POST = (async ({ request }) => { /* validate body with Zod */ return new Response(null, { status: 201 }); }) satisfies APIRoute;
```
- Static endpoints (default) run at build: `src/pages/data.json.ts` → `/data.json`; dynamic ones need `getStaticPaths()`.
- Export `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, or `ALL`; `HEAD` is derived from `GET`; unmatched methods go to the 404 page.
- Endpoints with a file extension in the URL are served without a trailing slash.
- Use endpoints for webhooks, feeds, files, public APIs consumed by others. Use actions for your own UI's mutations.

## Actions (`src/actions/index.ts`, `astro:actions`)
```ts
import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro/zod';
export const server = {
  newsletter: {
    subscribe: defineAction({
      accept: 'form',                                  // omit for JSON/RPC calls
      input: z.object({ email: z.email(), consent: z.coerce.boolean() }),
      handler: async ({ email }, ctx) => {
        if (!ctx.locals.user) throw new ActionError({ code: 'UNAUTHORIZED', message: 'Sign in first' });
        return { ok: true };
      },
    }),
  },
};
```
- Client: `const { data, error } = await actions.newsletter.subscribe(formData)`; `isInputError(error)` → `error.fields.email`;
  `.orThrow()` for exceptions. Results are serialized with devalue (Date, Map, Set, URL work).
- No-JS forms: `<form method="POST" action={actions.newsletter.subscribe}>` on an on-demand page; read with
  `Astro.getActionResult(actions.newsletter.subscribe)` and redirect on success (Post/Redirect/Get).
- Server-side calls: `Astro.callAction(action, input)` / `context.callAction()`.
- Form field mapping with `accept: 'form'`: numbers `z.number()`, checkboxes `z.coerce.boolean()`, files `z.instanceof(File)`,
  repeated names `z.array()`; empty values arrive as `null`. Add `enctype="multipart/form-data"` for files.
- Middleware integration: `getActionContext(context)` from `astro:actions` gives `action` (`calledFrom: 'form' | 'rpc'`,
  `handler()`), `setActionResult`, `serializeActionResult` — for persisting form results across redirects (session-backed).

## Action security (non-negotiable)
- Every action is a **public POST endpoint** at `/_actions/<name>` — callable by anyone, with any input.
- Validate with `input`, authorize **inside each handler** (`ctx.locals.user`, roles, object ownership), throw `ActionError`
  with an HTTP status name as `code` (`UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_REQUEST`, `PAYLOAD_TOO_LARGE`, …).
- Gating actions in middleware (e.g. blocking RPC calls) is defense-in-depth, not authorization. The docs' middleware gating
  example sets a session cookie on every request, which makes its own check pass — don't copy it as is.
- Keep `security.checkOrigin` (default `true`) on — it rejects cross-site form posts to on-demand routes.
