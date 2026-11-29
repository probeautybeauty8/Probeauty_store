/** Vitrina de vidrio con los favoritos (carátulas «Lila editorial»): ver, elegir tono y agregar a la bolsa. */
import { Plus } from 'lucide-react';
import { money } from '@/core/format';
import type { Product } from '@/core/types';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { MediaImg } from '@/shared/ui/Media';
import { quickAdd } from '@/features/storefront/actions';
import { $openProduct } from '@/features/storefront/state';

export function Shelf({ title, products, loading }: { title: string; products: Product[]; loading: boolean }) {
  if (!loading && !products.length) return null;
  return (
    <aside className="hero__shelf glass" aria-label={title || 'Favoritos'}>
      <p className="hero__shelf-title">{title}</p>
      <div className="hero__shelf-row">
        {loading
          ? [0, 1, 2].map((i) => (
              <div key={i} className="shelf-item" aria-hidden="true">
                <span className="shelf-item__media skeleton" />
                <span className="skeleton sk-line" />
              </div>
            ))
          : products.map((p) => <ShelfItem key={p.id} p={p} />)}
      </div>
    </aside>
  );
}

function ShelfItem({ p }: { p: Product }) {
  return (
    <article className="shelf-item">
      <button
        type="button"
        className="shelf-item__media"
        onClick={() => $openProduct.set(p.id)}
        aria-label={`Ver ${p.name}`}
      >
        {p.images[0] ? <MediaImg src={p.images[0]} alt="" width={420} eager /> : <NoPhoto />}
      </button>
      <div className="shelf-item__row">
        <div>
          <p className="shelf-item__name">{p.name}</p>
          <p className="shelf-item__price num">{p.price === null ? 'Por confirmar' : money(p.price)}</p>
        </div>
        <button
          type="button"
          className="shelf-item__add"
          onClick={() => quickAdd(p)}
          aria-label={p.shades.length > 1 ? `Elegir tono de ${p.name}` : `Agregar ${p.name} a la bolsa`}
        >
          <Plus />
        </button>
      </div>
    </article>
  );
}
