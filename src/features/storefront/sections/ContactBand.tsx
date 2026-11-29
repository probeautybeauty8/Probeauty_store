/**
 * Invitación final a escribir: una franja negra de lado a lado, con el título en blanco, el botón
 * de WhatsApp, los contactos y un emblema de labios que brilla en lila.
 */
import { type ReactNode } from 'react';
import { fillContacts } from '@/core/format';
import type { Contacts, SiteSections } from '@/core/types';
import { greetingMessage, waLink } from '@/core/whatsapp';
import { estrella } from '@/shared/brand/estrella';
import { WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { Emph } from '@/shared/ui/Emph';

export function ContactBand({
  s,
  contacts,
  extra,
}: {
  s: SiteSections['contacto'];
  contacts: Contacts;
  extra: ReactNode;
}) {
  const wa = waLink(contacts.whatsapp, greetingMessage());
  return (
    <section id="contacto" className="band" data-section="contacto">
      <span className="band__glow" aria-hidden="true" />
      <div className="wrap band__inner">
        <div className="band__copy">
          <h2 className="band__title">
            <Emph text={s.title} />
          </h2>
          <p className="band__text">{fillContacts(s.text, contacts)}</p>
          {wa ? (
            <a className="btn band__cta" href={wa} target="_blank" rel="noopener">
              <WhatsAppIcon /> Escríbeme por WhatsApp
            </a>
          ) : null}
          {extra}
        </div>
        <BandArt />
      </div>
    </section>
  );
}

/** Los labios del logo en lila luminoso, con destellos: el sello de la casa sobre el negro. */
function BandArt() {
  return (
    <div className="band__art" aria-hidden="true">
      <svg viewBox="400 -60 460 340" className="band__lips">
        <defs>
          <linearGradient id="band-labios" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f1e3fc" />
            <stop offset="0.45" stopColor="#c99be9" />
            <stop offset="1" stopColor="#8b7cdb" />
          </linearGradient>
          <filter id="band-halo" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>
        <use href="#pb-logo-labios" fill="#a16fcb" opacity="0.55" filter="url(#band-halo)" />
        <use href="#pb-logo-labios" fill="url(#band-labios)" />
        <path className="band__spark" d={estrella(820, -8, 26)} />
        <path className="band__spark band__spark--b" d={estrella(468, 214, 15)} />
        <path className="band__spark band__spark--c" d={estrella(770, 236, 10)} />
      </svg>
    </div>
  );
}
