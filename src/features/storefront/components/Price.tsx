/** Precio de un producto: actual, anterior tachado (oferta) o «por confirmar». */
import { discountPercent, money } from '@/core/format';
import type { Product } from '@/core/types';

export function Price({ p, big = false }: { p: Product; big?: boolean }) {
  const off = discountPercent(p.price, p.compareAtPrice);
  if (p.price === null)
    return <span className={`price price--ask${big ? ' price--big' : ''}`}>Precio por confirmar</span>;
  return (
    <span className={`price num${big ? ' price--big' : ''}`}>
      <span className="price__now">{money(p.price)}</span>
      {off > 0 && p.compareAtPrice ? <s className="price__old">{money(p.compareAtPrice)}</s> : null}
    </span>
  );
}
