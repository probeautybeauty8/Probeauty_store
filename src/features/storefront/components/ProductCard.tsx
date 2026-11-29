/**
 * Tarjeta de producto: la foto completa arriba, sin nada encima, y debajo un panel de vidrio líquido con el
 * nombre, la marca, el precio, los tonos y el botón de agregar. Detrás del vidrio va el reflejo de la misma
 * foto (volteada y difuminada), así el panel toma el color del producto como si estuviera encima de ella.
 * La miniatura de la foto (32 px) aparece al instante, difuminada, mientras llega la foto real.
 */
import type { CSSProperties } from 'react';
import { Plus } from 'lucide-react';
import { isSoldOut, shownStock } from '@/core/cart';
import { discountPercent, stockText } from '@/core/format';
import type { Product } from '@/core/types';
import { cdn } from '@/data/media/cloudinary';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { MediaImg, useMediaSrc } from '@/shared/ui/Media';
import { quickAdd } from '@/features/storefront/actions';
import { Price } from '@/features/storefront/components/Price';
import { $openProduct } from '@/features/storefront/state';

/** Ancho de la miniatura: suficiente para el color, menos de 1 KB. */
const THUMB = 32;

/** `i`: posición en su lista, para que al desplazarse lleguen escalonadas (motion.css). */
export function ProductCard({ p, size = 'md', i = 0 }: { p: Product; size?: 'md' | 'lg'; i?: number }) {
  const off = discountPercent(p.price, p.compareAtPrice);
  const sold = isSoldOut(p);
  const open = () => $openProduct.set(p.id);
  const stock = shownStock(p);
  const url = useMediaSrc(p.images[0] ?? '');
  const thumb = url ? cdn(url, THUMB) : '';
  return (
    <article
      className={`pcard pcard--${size}${sold ? ' is-sold' : ''}`}
      style={{ '--i': i, '--c': i % 4 } as CSSProperties}
    >
      {/* El artículo lo anima el desplazamiento (motion.css); el interior se eleva con el mouse */}
      <div className="pcard__in">
        <div className="pcard__media">
          {thumb ? <img className="pcard__lqip" src={thumb} alt="" aria-hidden="true" decoding="async" /> : null}
          {/* La foto entera abre la ficha con el mouse; con teclado se usa el nombre (un solo punto de foco) */}
          <button type="button" className="pcard__open" onClick={open} tabIndex={-1} aria-hidden="true">
            {p.images[0] ? <MediaImg src={p.images[0]} alt="" width={640} className="pcard__img" /> : <NoPhoto />}
          </button>
        </div>

        <div className="pcard__foot">
          {thumb ? (
            <span className="pcard__mirror" aria-hidden="true">
              <img src={thumb} alt="" decoding="async" />
            </span>
          ) : null}
          <div className="pcard__glass liquid">
            <h3 className="pcard__name">
              <button type="button" onClick={open}>
                {p.name}
              </button>
            </h3>
            <p className="pcard__meta">
              {p.brand ? <span className="pcard__brand">{p.brand}</span> : null}
              {p.isNew ? <span className="pcard__tag pcard__tag--new">Nuevo</span> : null}
              {stock !== null ? (
                <span className={`pcard__tag num${stock <= 3 ? ' pcard__tag--low' : ''}`}>{stockText(stock)}</span>
              ) : null}
            </p>
            <div className="pcard__row">
              <Price p={p} />
              {off > 0 ? <span className="pcard__tag pcard__tag--off num">−{off}%</span> : null}
              {p.shades.length ? (
                <span className="pcard__shades" aria-label={`${p.shades.length} tonos`}>
                  {p.shades.slice(0, 4).map((s) => (
                    <span key={s.name} className="dot" style={{ background: s.hex }} title={s.name} />
                  ))}
                  {p.shades.length > 4 ? <span className="pcard__more">+{p.shades.length - 4}</span> : null}
                </span>
              ) : null}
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
      </div>
    </article>
  );
}

export function ProductSkeleton() {
  return (
    <div className="pcard pcard--skeleton" aria-hidden="true">
      <span className="pcard__in">
        <span className="pcard__media skeleton" />
        <span className="pcard__foot">
          <span className="pcard__glass skeleton" />
        </span>
      </span>
    </div>
  );
}
