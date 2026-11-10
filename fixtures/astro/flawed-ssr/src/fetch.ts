import { astro, FetchState } from 'astro/fetch';
export default {
  async fetch(request: Request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/admin') && !request.headers.get('x-admin')) {
      return new Response('Forbidden', { status: 403 });
    }
    return astro(new FetchState(request));
  },
};
