/** Tarjeta de producto (con agregado rápido a la bolsa) y su esqueleto de carga. */
import { Plus } from 'lucide-react';
import { isSoldOut } from '@/core/cart';
import { discountPercent } from '@/core/format';
import type { Product } from '@/core/types';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { MediaImg } from '@/shared/ui/Media';
import { quickAdd } from '@/features/storefront/actions';
import { Price } from '@/features/storefront/components/Price';
import { $openProduct } from '@/features/storefront/state';

export function ProductCard({ p, size = 'md' }: { p: Product; size?: 'md' | 'lg' }) {
  const off = discountPercent(p.price, p.compareAtPrice);
  const sold = isSoldOut(p);
  const open = () => $openProduct.set(p.id);
  return (
    <article className={`pcard pcard--${size}${sold ? ' is-sold' : ''}`}>
      <div className="pcard__media">
        <button type="button" className="pcard__open" onClick={open} aria-label={`Ver ${p.name}`}>
          {p.images[0] ? <MediaImg src={p.images[0]} alt="" width={640} className="pcard__img" /> : <NoPhoto />}
        </button>
        <span className="pcard__badges">
          {p.isNew ? <span className="chip chip--new">Nuevo</span> : null}
          {off > 0 ? <span className="chip chip--off num">−{off}%</span> : null}
        </span>
        {sold ? (
          <span className="pcard__sold">Agotado</span>
        ) : (
          <button
            type="button"
            className="pcard__add"
            onClick={() => quickAdd(p)}
            aria-label={p.shades.length > 1 ? `Elegir tono de ${p.name}` : `Agregar ${p.name} a la bolsa`}
          >
            <Plus />
          </button>
        )}
      </div>
      <div className="pcard__body">
        {p.brand ? <p className="pcard__brand">{p.brand}</p> : null}
        <h3 className="pcard__name">
          <button type="button" onClick={open}>
            {p.name}
          </button>
        </h3>
        <Price p={p} />
        {p.shades.length ? (
          <span className="pcard__shades" aria-label={`${p.shades.length} tonos`}>
            {p.shades.slice(0, 5).map((s) => (
              <span key={s.name} className="dot" style={{ background: s.hex }} title={s.name} />
            ))}
            {p.shades.length > 5 ? <span className="pcard__more">+{p.shades.length - 5}</span> : null}
          </span>
        ) : null}
        {p.showQuantity && !sold && p.stock !== null ? (
          <p className="pcard__stock num">{p.stock <= 3 ? `¡Quedan ${p.stock}!` : `${p.stock} disponibles`}</p>
        ) : null}
      </div>
    </article>
  );
}

export function ProductSkeleton() {
  return (
    <div className="pcard pcard--skeleton" aria-hidden="true">
      <span className="pcard__media skeleton" />
      <span className="skeleton sk-line" style={{ width: '70%' }} />
      <span className="skeleton sk-line" style={{ width: '40%' }} />
    </div>
  );
}
