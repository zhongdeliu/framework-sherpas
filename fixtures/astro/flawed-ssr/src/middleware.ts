import { defineMiddleware } from 'astro:middleware';
export const onRequest = defineMiddleware(async (context, next) => {
  context.locals = { user: { id: '1', name: 'Fixture' } };
  return next();
});
