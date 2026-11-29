/**
 * Tarjeta de producto: la foto completa y, flotando encima, un panel de vidrio líquido (como los widgets
 * del iPhone) con la marca, el nombre, el precio, los tonos y el botón de agregar a la bolsa.
 * Tocar la foto o el nombre abre la ficha. También su esqueleto de carga.
 */
import type { CSSProperties } from 'react';
import { Plus } from 'lucide-react';
import { isSoldOut } from '@/core/cart';
import { discountPercent } from '@/core/format';
import type { Product } from '@/core/types';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { MediaImg } from '@/shared/ui/Media';
import { quickAdd } from '@/features/storefront/actions';
import { Price } from '@/features/storefront/components/Price';
import { $openProduct } from '@/features/storefront/state';

/** `i`: posición en su lista, para que al desplazarse lleguen escalonadas (motion.css). */
export function ProductCard({ p, size = 'md', i = 0 }: { p: Product; size?: 'md' | 'lg'; i?: number }) {
  const off = discountPercent(p.price, p.compareAtPrice);
  const sold = isSoldOut(p);
  const open = () => $openProduct.set(p.id);
  const stock = p.showQuantity && !sold && p.stock !== null ? p.stock : null;
  return (
    <article
      className={`pcard pcard--${size}${sold ? ' is-sold' : ''}`}
      style={{ '--i': i, '--c': i % 4 } as CSSProperties}
    >
      <div className="pcard__media">
        {/* La foto entera abre la ficha con el mouse; con teclado se usa el nombre (un solo punto de foco) */}
        <button type="button" className="pcard__open" onClick={open} tabIndex={-1} aria-hidden="true">
          {p.images[0] ? <MediaImg src={p.images[0]} alt="" width={720} className="pcard__img" /> : <NoPhoto />}
        </button>
        <span className="pcard__badges">
          {p.isNew ? <span className="chip chip--new liquid">Nuevo</span> : null}
          {off > 0 ? <span className="chip chip--off num">−{off}%</span> : null}
        </span>
        {stock !== null ? (
          <span className={`pcard__stock chip liquid num${stock <= 3 ? ' is-low' : ''}`}>
            {stock <= 3 ? `¡Quedan ${stock}!` : `${stock} disponibles`}
          </span>
        ) : null}
        <div className="pcard__glass liquid">
          <div className="pcard__info">
            {p.brand ? <p className="pcard__brand">{p.brand}</p> : null}
            <h3 className="pcard__name">
              <button type="button" onClick={open}>
                {p.name}
              </button>
            </h3>
            <div className="pcard__row">
              <Price p={p} />
              {p.shades.length ? (
                <span className="pcard__shades" aria-label={`${p.shades.length} tonos`}>
                  {p.shades.slice(0, 4).map((s) => (
                    <span key={s.name} className="dot" style={{ background: s.hex }} title={s.name} />
                  ))}
                  {p.shades.length > 4 ? <span className="pcard__more">+{p.shades.length - 4}</span> : null}
                </span>
              ) : null}
            </div>
          </div>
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
      </div>
    </article>
  );
}

export function ProductSkeleton() {
  return (
    <div className="pcard pcard--skeleton" aria-hidden="true">
      <span className="pcard__media skeleton" />
    </div>
  );
}
