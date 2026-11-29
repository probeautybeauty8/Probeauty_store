/** Preguntas frecuentes: tarjetas de vidrio líquido sobre auras lila. */
import type { CSSProperties } from 'react';
import { ChevronDown } from 'lucide-react';
import { fillContacts } from '@/core/format';
import type { Contacts, SiteSections } from '@/core/types';
import { SectionHead } from '@/features/storefront/sections/SectionHead';

export function Faq({ s, contacts }: { s: SiteSections['preguntas']; contacts: Contacts }) {
  const items = s.items.filter((x) => x.q.trim());
  if (!items.length) return null;
  return (
    <section id="preguntas" className="faq" data-section="preguntas">
      <span className="faq__aura faq__aura--a" aria-hidden="true" />
      <span className="faq__aura faq__aura--b" aria-hidden="true" />
      <div className="wrap faq__grid">
        <SectionHead title={s.title} text={fillContacts(s.subtitle, contacts)} />
        <div className="faq__list">
          {items.map((it, i) => (
            <details key={i} className="faq__item liquid" style={{ '--i': i } as CSSProperties}>
              <summary>
                <span>{it.q}</span>
                <span className="faq__chev" aria-hidden="true">
                  <ChevronDown />
                </span>
              </summary>
              <p>{fillContacts(it.a, contacts)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
