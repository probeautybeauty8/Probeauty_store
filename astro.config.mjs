// @ts-check
/**
 * Configuración de Astro.
 *  - Todo se genera como HTML estático: se puede publicar en Cloudflare, Netlify o Vercel sin servidor.
 *  - Los datos llegan desde Supabase en el navegador. Sin PUBLIC_SUPABASE_URL ni
 *    PUBLIC_SUPABASE_PUBLISHABLE_KEY la página funciona en modo demostración (datos en el navegador).
 *  - /login y /admin son páginas propias (build.format «file» → login.html y admin.html).
 */
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  output: 'static',
  integrations: [react()],
  trailingSlash: 'never',
  build: { format: 'file' },
  compressHTML: true,
  devToolbar: { enabled: false },
  server: { port: 4321 },
});
