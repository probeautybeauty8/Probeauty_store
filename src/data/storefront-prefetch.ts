/**
 * Lectura adelantada del catálogo: index.astro pide storefront() apenas llega el HTML, en paralelo con el
 * código de la página, en lugar de esperar a que cargue supabase-js (más de 200 KB). Así los productos y
 * sus fotos aparecen alrededor de un segundo antes en la primera visita.
 */
import type { Storefront } from '@/core/types';
import { type StorefrontRaw, storefrontFromRaw } from '@/data/supabase/storefront-raw';

declare global {
  interface Window {
    __pbTienda?: Promise<StorefrontRaw | null>;
  }
}

/** La lectura adelantada, una sola vez; null si no hubo o falló (entonces se usa el repositorio). */
export async function takePrefetchedStorefront(): Promise<Storefront | null> {
  const pending = typeof window === 'undefined' ? undefined : window.__pbTienda;
  if (!pending) return null;
  window.__pbTienda = undefined;
  try {
    const raw = await pending;
    return raw ? storefrontFromRaw(raw) : null;
  } catch {
    return null;
  }
}
