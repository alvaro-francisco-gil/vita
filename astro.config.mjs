import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://varovita.md',
  i18n: { locales: ['en', 'es'], defaultLocale: 'en' },
});
