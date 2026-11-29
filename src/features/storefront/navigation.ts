/** Enlaces del menú según las secciones encendidas. */
import type { Site } from '@/core/types';

export interface NavLink {
  href: string;
  label: string;
}

export function navLinks(site: Site): NavLink[] {
  const s = site.sections;
  return [
    s.tienda.enabled && { href: '#tienda', label: 'Tienda' },
    s.categorias.enabled && { href: '#categorias', label: 'Categorías' },
    s.conoceme.enabled && { href: '#conoceme', label: 'Conóceme' },
    s.preguntas.enabled && { href: '#preguntas', label: 'Preguntas' },
  ].filter(Boolean) as NavLink[];
}
