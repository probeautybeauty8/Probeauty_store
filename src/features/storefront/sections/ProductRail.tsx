/** Carril horizontal de productos (recién llegados y favoritos). */
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '@/core/types';
import { ProductCard } from '@/features/storefront/components/ProductCard';
import { SectionHead } from '@/features/storefront/sections/SectionHead';

export function ProductRail({
  id,
  section,
  title,
  text,
  items,
  big = false,
}: {
  id: string;
  section: string;
  title: string;
  text: string;
  items: Product[];
  big?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  if (!items.length) return null;
  const move = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  return (
    <section id={id} className={`rail${big ? ' rail--big' : ''}`} data-section={section}>
      <div className="wrap">
        <SectionHead title={title} text={text}>
          {items.length > 3 ? (
            <div className="rail__arrows">
              <button type="button" className="icon-btn glass" onClick={() => move(-1)} aria-label="Anteriores">
                <ChevronLeft />
              </button>
              <button type="button" className="icon-btn glass" onClick={() => move(1)} aria-label="Siguientes">
                <ChevronRight />
              </button>
            </div>
          ) : null}
        </SectionHead>
        <div className="rail__track" ref={track}>
          {items.map((p, i) => (
            <ProductCard key={p.id} p={p} size={big ? 'lg' : 'md'} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
