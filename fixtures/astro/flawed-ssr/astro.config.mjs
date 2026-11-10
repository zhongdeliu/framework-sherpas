import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import remarkToc from 'remark-toc';

export default defineConfig({
  integrations: [react()],
  security: { checkOrigin: false },
  markdown: { remarkPlugins: [remarkToc] },
  experimental: {
    rustCompiler: true,
  },
});
