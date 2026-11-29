import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Pruebas sin navegador:
//  - src/**: reglas puras (mensaje de WhatsApp, bolsa, precios, validación) y la arquitectura por capas.
//  - supabase/tests/**: las migraciones corridas en PGlite (permisos, storefront, firma de Cloudinary).
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.ts', 'supabase/tests/**/*.test.ts'],
    environment: 'node',
  },
});
