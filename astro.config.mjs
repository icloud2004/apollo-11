import { defineConfig } from 'astro/config';
import process from 'node:process';
import sitemap from '@astrojs/sitemap';

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (productionHost ? `https://${productionHost}` : undefined);

export default defineConfig({
  site,
  // La política de seguridad solo permite ejecutar scripts servidos desde el propio sitio.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: site ? [sitemap({ filter: (url) => !url.endsWith('/eagle/') })] : [],
});
