/**
 * Categorías como cartelera de cine: tarjetas horizontales en diagonal con su foto y un velo negro
 * elegante con el nombre. Con mouse, la tarjeta bajo el cursor crece un poco y, si hay más categorías
 * de las que caben, aparecen flechas; en el celular se deslizan con el dedo. Tocar una filtra la tienda.
 */
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { useStore } from '@nanostores/react';
import { ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { plural } from '@/core/format';
import type { Category, Product, SiteSections } from '@/core/types';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { MediaImg } from '@/shared/ui/Media';
import { SectionHead } from '@/features/storefront/sections/SectionHead';
import { $category } from '@/features/storefront/state';

/** Si la fila se puede desplazar y si está en el inicio o en el final (para las flechas y los bordes). */
interface Edges {
  overflow: boolean;
  start: boolean;
  end: boolean;
}

function useEdges(ref: RefObject<HTMLElement | null>, count: number): Edges {
  const [edges, setEdges] = useState<Edges>({ overflow: false, start: true, end: true });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = el.scrollWidth - el.clientWidth;
        const next = { overflow: max > 2, start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 };
        setEdges((prev) =>
          prev.overflow === next.overflow && prev.start === next.start && prev.end === next.end ? prev : next,
        );
      });
    };
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', measure);
      ro.disconnect();
    };
  }, [ref, count]);
  return edges;
}

const countLabel = (n: number) => (n === 0 ? 'Sin productos aún' : plural(n, 'producto', 'productos'));

export function Categories({
  s,
  categories,
  products,
}: {
  s: SiteSections['categorias'];
  categories: Category[];
  products: Product[];
}) {
  const active = useStore($category);
  const row = useRef<HTMLUListElement>(null);
  const edges = useEdges(row, categories.length);
  if (!categories.length) return null;

  const count = (id: string) => products.filter((p) => p.categoryId === id).length;
  const choose = (id: string) => {
    $category.set(id);
    document.getElementById('tienda')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /** Avanza o retrocede una «página» de tarjetas completas. */
  const page = (dir: 1 | -1) => {
    const el = row.current;
    const item = el?.querySelector<HTMLElement>('.cine__item');
    if (!el || !item) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = item.getBoundingClientRect().width + gap;
    const visible = Math.max(1, Math.floor((el.clientWidth + gap) / step));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * visible * step, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section id="categorias" className="cine" data-section="categorias">
      <div className="wrap">
        <SectionHead title={s.title} text={s.subtitle}>
          {edges.overflow ? (
            <div className="cine__arrows">
              <button
                type="button"
                className="cine__arrow"
                onClick={() => page(-1)}
                disabled={edges.start}
                aria-controls="cartelera"
                aria-label="Categorías anteriores"
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                className="cine__arrow"
                onClick={() => page(1)}
                disabled={edges.end}
                aria-controls="cartelera"
                aria-label="Más categorías"
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </SectionHead>
        <ul
          id="cartelera"
          ref={row}
          className="cine__row"
          role="list"
          data-start={edges.start || undefined}
          data-end={edges.end || undefined}
        >
          {categories.map((c, i) => {
            const on = active === c.id;
            return (
              <li key={c.id} className="cine__item" style={{ '--i': i } as CSSProperties}>
                <button
                  type="button"
                  className={`cine__card${on ? ' is-active' : ''}`}
                  onClick={() => choose(c.id)}
                  aria-pressed={on}
                >
                  <span className="cine__frame">
                    <span className="cine__media" aria-hidden="true">
                      {c.image ? (
                        <MediaImg src={c.image} alt="" width={680} className="cine__img" />
                      ) : (
                        <NoPhoto className="cine__img cine__img--none" />
                      )}
                    </span>
                    <span className="cine__shade" aria-hidden="true" />
                    <span className="cine__label">
                      <span className="cine__name">{c.name}</span>
                      <span className="cine__meta">
                        <span className="cine__count num">{countLabel(count(c.id))}</span>
                        <span className="cine__go" aria-hidden="true">
                          Ver productos <ArrowRight />
                        </span>
                      </span>
                    </span>
                    {on ? (
                      <span className="cine__check" aria-hidden="true">
                        <Check />
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
