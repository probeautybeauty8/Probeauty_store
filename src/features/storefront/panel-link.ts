/** El acceso de la tienda (un ícono): si este navegador ya entró, va directo adentro, sin el formulario. */
import { useEffect, useState } from 'react';
import { hasSessionHint } from '@/data/session-hint';

export function usePanelLink(): { href: string; label: string } {
  const [inside, setInside] = useState(false);
  useEffect(() => setInside(hasSessionHint()), []);
  return inside ? { href: '/admin', label: 'Mi cuenta' } : { href: '/login', label: 'Iniciar sesión' };
}
