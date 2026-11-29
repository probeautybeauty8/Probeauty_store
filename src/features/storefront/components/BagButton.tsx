/** Botón de la bolsa con el contador de piezas. */
import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { ShoppingBag } from 'lucide-react';
import { $bagOpen, $cart } from '@/features/storefront/state';

export function BagButton() {
  const lines = useStore($cart);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const count = hydrated ? lines.reduce((a, l) => a + l.qty, 0) : 0;
  return (
    <button
      type="button"
      className="bagbtn"
      onClick={() => $bagOpen.set(true)}
      aria-label={count ? `Abrir mi bolsa (${count} ${count === 1 ? 'producto' : 'productos'})` : 'Abrir mi bolsa'}
    >
      <ShoppingBag />
      {count ? (
        <span className="bagbtn__count num" key={count}>
          {count}
        </span>
      ) : null}
    </button>
  );
}
