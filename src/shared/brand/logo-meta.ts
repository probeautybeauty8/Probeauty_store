/**
 * Datos ligeros del logo para los componentes de React: tamaño y nombre de cada parte.
 * Los trazos completos viven en logo-paths.ts y se insertan UNA vez en el HTML (LogoSprite.astro);
 * cada logo los reutiliza con <use href="#pb-logo-…">, así no pesan en el JavaScript.
 */
export const LOGO_VIEWBOX = '0 0 1021 544';
export const LOGO_PARTES = ['p', 'r', 'labios', 'b', 'ea', 'u', 't', 'y'] as const;
export type LogoParteId = (typeof LOGO_PARTES)[number];
/** Centro de los labios (para el «beso» de la animación). */
export const LOGO_LABIOS = { cx: 615.2, cy: 103.9 };
