/**
 * Categorías en diagonal de vidrio: tarjetas inclinadas con su foto, el nombre y el conteo en una cápsula
 * de vidrio líquido y, detrás, un resplandor del color de la propia foto. Con mouse, la tarjeta crece y un
 * brillo la cruza; si hay más de las que caben, flechas de vidrio; en el celular se deslizan con el dedo.
 * Tocar una filtra la tienda.
 */
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { useStore } from '@nanostores/react';
import { ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { plural } from '@/core/format';
import type { Category, Product, SiteSections } from '@/core/types';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { cdn } from '@/data/media/cloudinary';
import { MediaImg, useMediaSrc } from '@/shared/ui/Media';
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
                <CategoryCard c={c} on={on} count={count(c.id)} onChoose={() => choose(c.id)} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Una categoría: el resplandor (miniatura difuminada), la foto en diagonal y la cápsula de vidrio. */
function CategoryCard({ c, on, count, onChoose }: { c: Category; on: boolean; count: number; onChoose: () => void }) {
  const url = useMediaSrc(c.image);
  const thumb = url ? cdn(url, 32) : '';
  return (
    <button type="button" className={`cine__card${on ? ' is-active' : ''}`} onClick={onChoose} aria-pressed={on}>
      {thumb ? (
        <span className="cine__glow" aria-hidden="true">
          <img src={thumb} alt="" decoding="async" />
        </span>
      ) : null}
      <span className="cine__frame">
        <span className="cine__media" aria-hidden="true">
          {c.image ? (
            <MediaImg src={c.image} alt="" width={680} className="cine__img" />
          ) : (
            <NoPhoto className="cine__img cine__img--none" />
          )}
        </span>
        <span className="cine__shade" aria-hidden="true" />
        <span className="cine__shine" aria-hidden="true" />
        <span className="cine__label liquid">
          <span className="cine__text">
            <span className="cine__name">{c.name}</span>
            <span className="cine__count num">{countLabel(count)}</span>
          </span>
          <span className="cine__go" aria-hidden="true">
            {on ? <Check /> : <ArrowRight />}
          </span>
        </span>
      </span>
    </button>
  );
}
