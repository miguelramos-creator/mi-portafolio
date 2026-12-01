// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://miguelramos-cabrera.com',
  // Sitemap para Google: sin la 404 (noindex). /api/ no es una página, así que nunca aparece.
  integrations: [sitemap({ filter: (page) => !/\/404\/?$/.test(page) })],
  i18n: {
    locales: ['en', 'es', 'fr'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
