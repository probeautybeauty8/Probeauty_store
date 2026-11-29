/** El enlace al panel de la tienda: si este navegador ya entró, va directo al panel (sin el formulario). */
import { useEffect, useState } from 'react';
import { hasSessionHint } from '@/data/session-hint';

export function usePanelLink(): { href: string; label: string } {
  const [inside, setInside] = useState(false);
  useEffect(() => setInside(hasSessionHint()), []);
  return inside ? { href: '/admin', label: 'Mi panel' } : { href: '/login', label: 'Iniciar sesión' };
}
