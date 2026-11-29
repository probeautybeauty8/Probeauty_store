/**
 * Última copia de la tienda guardada en el navegador: la tienda la muestra al instante mientras se
 * pone al día, y el inicio de sesión y la página 404 leen de aquí el logo propio sin esperar a la red.
 */
import type { Storefront } from '@/core/types';

const CACHE_KEY = 'pb-tienda-v1';
/** Lo lee el <head> (Base.astro) antes de pintar: «1» = hay logo propio, sin bienvenida animada. */
const OWN_LOGO_KEY = 'pb-logo-propio';

export function readStorefrontCache(): Storefront | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Storefront) : null;
  } catch {
    return null;
  }
}

export function writeStorefrontCache(sf: Storefront): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(sf));
    localStorage.setItem(OWN_LOGO_KEY, sf.brand.logoUrl ? '1' : '0');
  } catch {
    /* sin almacenamiento (navegación privada): la tienda igual funciona */
  }
}

/** Avisa que cambió el logo sin tener la tienda completa (el panel, al guardar Configuración). */
export function rememberOwnLogo(hasOwnLogo: boolean): void {
  try {
    localStorage.setItem(OWN_LOGO_KEY, hasOwnLogo ? '1' : '0');
  } catch {
    /* sin almacenamiento */
  }
}

/** Logo propio de la última visita ('' = el logo animado de Pro Beauty). */
export function cachedLogoUrl(): string {
  return readStorefrontCache()?.brand?.logoUrl ?? '';
}
