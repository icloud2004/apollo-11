import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (productionHost ? `https://${productionHost}` : undefined);

export default defineConfig({
  site,
  integrations: site ? [sitemap()] : [],
});
