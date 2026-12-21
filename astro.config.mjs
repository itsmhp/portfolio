// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');
const isDev = process.argv.includes('dev');
// Panel /keystatic aktif saat dev (simpan ke file lokal) atau saat repo GitHub sudah diisi (simpan ke GitHub).
const withKeystatic = isDev || Boolean(env.PUBLIC_KEYSTATIC_REPO);

export default defineConfig({
  site: env.SITE_URL || 'https://hanifpratama.vercel.app',
  output: 'static',
  // Never ship local dev data or private files inside the serverless function.
  // The adapter matches exact paths only (no globs). npm run build fails if one slips through.
  adapter: vercel({
    excludeFiles: ['./.data/dev-store.json', './.env', './private/profile.json', './private/cv.pdf'],
  }),
  integrations: [react(), mdx(), ...(withKeystatic ? [keystatic()] : [])],
  vite: {
    // Tailwind only serves the third-party components (src/styles/ui.css).
    plugins: [tailwindcss()],
    // @keystatic/astro imports the virtual module astro:env/server, which Vite's dependency
    // pre-bundler cannot resolve. Without this exclude, dev hangs every React island.
    optimizeDeps: { exclude: ['@keystatic/astro'] },
  },
});
