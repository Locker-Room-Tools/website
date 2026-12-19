import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lockertools.org',
  base: process.env.SITE_BASE || '/',
  devToolbar: { enabled: false },
  trailingSlash: 'always',
});
