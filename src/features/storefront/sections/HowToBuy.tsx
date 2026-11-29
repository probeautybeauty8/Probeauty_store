/** Cómo comprar: los pasos y una conversación de WhatsApp de ejemplo que se reproduce sola. */
import type { CSSProperties } from 'react';
import type { CartLine, Product, SiteSections } from '@/core/types';
import { orderMessage } from '@/core/whatsapp';
import { WhatsAppChat } from '@/features/storefront/components/WhatsAppChat';
import { SectionHead } from '@/features/storefront/sections/SectionHead';

/** Nombre de la clienta del ejemplo. */
const CUSTOMER = 'Ana';

export function HowToBuy({ s, products }: { s: SiteSections['comoComprar']; products: Product[] }) {
  // El ejemplo usa productos reales de la tienda (o uno de ejemplo si todavía no hay)
  const sample: CartLine[] = products
    .filter((p) => p.price !== null)
    .slice(0, 2)
    .map((p, i) => ({
      key: p.id,
      productId: p.id,
      name: p.name,
      shade: p.shades[0]?.name ?? '',
      qty: i === 0 ? 2 : 1,
      price: p.price,
      image: '',
    }));
  const lines: CartLine[] = sample.length
    ? sample
    : [{ key: 'x', productId: 'x', name: 'Labial mate', shade: 'Lila suave', qty: 1, price: 85, image: '' }];
  return (
    <section id="como-comprar" className="how" data-section="comoComprar">
      <div className="wrap how__grid">
        <div>
          <SectionHead title={s.title} text={s.subtitle} />
          <ol className="steps">
            {s.steps.map((st, i) => (
              <li key={i} style={{ '--i': i } as CSSProperties}>
                <span className="steps__n num">{i + 1}</span>
                <div>
                  <h3>{st.title}</h3>
                  <p>{st.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <WhatsAppChat
          order={orderMessage(lines, { customerName: CUSTOMER })}
          customer={CUSTOMER}
          items={lines.length}
        />
      </div>
    </section>
  );
}
