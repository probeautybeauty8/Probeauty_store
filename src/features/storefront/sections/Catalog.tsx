/** La tienda: buscador, filtros por categoría y cuadrícula de productos. */
import { useMemo, useState } from 'react';
import { useStore } from '@nanostores/react';
import { LayoutGrid, Search } from 'lucide-react';
import type { Category, Product, SiteSections } from '@/core/types';
import { ProductCard, ProductSkeleton } from '@/features/storefront/components/ProductCard';
import { SectionHead } from '@/features/storefront/sections/SectionHead';
import { $category } from '@/features/storefront/state';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function Catalog({
  s,
  products,
  categories,
  loading,
}: {
  s: SiteSections['tienda'];
  products: Product[];
  categories: Category[];
  loading: boolean;
}) {
  const active = useStore($category);
  const [q, setQ] = useState('');
  const names = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const list = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      if (active && p.categoryId !== active) return false;
      if (!words.length) return true;
      const hay = norm(
        [
          p.name,
          p.brand,
          p.description,
          p.finish,
          names.get(p.categoryId ?? '') ?? '',
          ...p.shades.map((x) => x.name),
        ].join(' '),
      );
      return words.every((w) => hay.includes(w));
    });
  }, [products, active, q, names]);
  const counts = (id: string) => products.filter((p) => p.categoryId === id).length;
  return (
    <section id="tienda" className="shop" data-section="tienda">
      <div className="wrap">
        <SectionHead title={s.title} text={s.subtitle}>
          <label className="search glass">
            <Search aria-hidden="true" />
            <span className="sr-only">Buscar</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Busca un producto o tono"
            />
          </label>
        </SectionHead>
        {categories.length ? (
          <div className="chips" role="group" aria-label="Categorías">
            <button
              type="button"
              className={`chipbtn${active === '' ? ' is-active' : ''}`}
              onClick={() => $category.set('')}
              aria-pressed={active === ''}
            >
              <LayoutGrid aria-hidden="true" /> Todo <span className="num">{products.length}</span>
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`chipbtn${active === c.id ? ' is-active' : ''}`}
                onClick={() => $category.set(active === c.id ? '' : c.id)}
                aria-pressed={active === c.id}
              >
                {c.name} <span className="num">{counts(c.id)}</span>
              </button>
            ))}
          </div>
        ) : null}
        <div className="grid" aria-busy={loading}>
          {loading
            ? Array.from({ length: 8 }, (_, i) => <ProductSkeleton key={i} />)
            : list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
        {!loading && !list.length ? (
          <div className="empty">
            <p>
              {q ? (
                <>
                  No encontré productos con «{q}».{' '}
                  <button type="button" onClick={() => setQ('')}>
                    Ver todos
                  </button>
                </>
              ) : (
                'Muy pronto habrá productos en esta categoría.'
              )}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
