import type { APIRoute } from 'astro';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const license = (pkg: string) => readFileSync(require.resolve(`${pkg}/LICENSE`), 'utf8');
const inter = license('@fontsource-variable/inter');
const space = license('@fontsource-variable/space-grotesk');
const plex = license('@fontsource/ibm-plex-mono');

export const GET: APIRoute = () =>
  new Response(`Inter\n${inter}\n\nSpace Grotesk\n${space}\n\nIBM Plex Mono\n${plex}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
