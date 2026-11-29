/**
 * Conóceme: la historia de la dueña. Su foto o video ocupa todo el lado izquierdo, desde la orilla de la
 * pantalla hasta donde empieza el texto, con esquinas rectas; en el celular va arriba, de lado a lado.
 */
import { STORE_NAME } from '@/core/config';
import { fillContacts } from '@/core/format';
import type { Contacts, SiteSections } from '@/core/types';
import { greetingMessage, waLink } from '@/core/whatsapp';
import { WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { MediaFill } from '@/features/storefront/components/MediaFill';
import { SplitTitle } from '@/features/storefront/sections/SectionHead';

export function About({ s, contacts }: { s: SiteSections['conoceme']; contacts: Contacts }) {
  const wa = waLink(contacts.whatsapp, greetingMessage());
  const paragraphs = fillContacts(s.text, contacts)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const hasMedia = s.media.type !== 'none' && !!s.media.url;
  return (
    <section id="conoceme" className="about" data-section="conoceme">
      <figure className={`about__media${hasMedia ? '' : ' about__media--art'}`}>
        {hasMedia ? (
          <MediaFill media={s.media} className="about__fill" alt={s.name || STORE_NAME} />
        ) : (
          <svg className="about__lips" viewBox="440 -10 380 240" aria-hidden="true">
            <use href="#pb-logo-labios" />
          </svg>
        )}
        {s.name ? <figcaption className="about__cap liquid">{s.name}</figcaption> : null}
      </figure>
      <div className="about__text">
        <h2 className="shead__title">
          <SplitTitle text={s.title} />
        </h2>
        {paragraphs.map((p, i) => (
          <p key={i} className={i === 0 ? 'about__lead' : undefined}>
            {p}
          </p>
        ))}
        {s.name ? <p className="about__sign">{s.name}</p> : null}
        {wa ? (
          <a className="btn btn--ink" href={wa} target="_blank" rel="noopener">
            <WhatsAppIcon /> Escríbeme
          </a>
        ) : null}
      </div>
    </section>
  );
}
