/** Acciones de la tienda compartidas por varios componentes. */
import type { Product } from '@/core/types';
import { toast } from '@/shared/ui/Toast';
import { $bagOpen, $openProduct, cartAdd } from '@/features/storefront/state';

export function quickAdd(p: Product) {
  if (p.shades.length > 1) return $openProduct.set(p.id);
  cartAdd(p, p.shades[0]?.name ?? '', 1);
  toast(`${p.name} está en tu bolsa`, { label: 'Ver bolsa', run: () => $bagOpen.set(true) });
}
