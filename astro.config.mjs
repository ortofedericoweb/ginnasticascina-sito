// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ginnasticascina.it',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // CSS sempre in linea: niente richieste che bloccano il primo disegno
    inlineStylesheets: 'always',
  },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      filter: (page) => !/\/(grazie|404)\/?$/.test(page),
      changefreq: 'monthly',
    }),
  ],
  image: {
    // Qualità sufficiente per foto da telefono, file leggeri
    service: { entrypoint: 'astro/assets/services/sharp', config: { limitInputPixels: false } },
  },
});
