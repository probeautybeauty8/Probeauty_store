/** Pie de página con el logo animado al entrar en pantalla. */
import { useEffect, useState } from 'react';
import { STORE_NAME, STORE_TAGLINE } from '@/core/config';
import type { Brand, Site } from '@/core/types';
import { Logo } from '@/shared/brand/Logo';
import { ContactList, Socials, hasContacts } from '@/features/storefront/components/ContactInfo';
import { navLinks } from '@/features/storefront/navigation';
import { usePanelLink } from '@/features/storefront/panel-link';

export function Footer({ brand, site, demo }: { brand: Brand; site: Site; demo: boolean }) {
  const links = navLinks(site);
  const panel = usePanelLink();
  const s = site.sections;
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className="footer" id="contacto-pie">
      <div className="footer__logo">
        <Logo animate="view" logoUrl={brand.logoUrl} />
      </div>
      <div className="footer__cols">
        <div>
          <h2 className="footer__h">La tienda</h2>
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
            {s.novedades.enabled ? (
              <li>
                <a href="#novedades">Recién llegados</a>
              </li>
            ) : null}
          </ul>
        </div>
        <div>
          <h2 className="footer__h">Ayuda</h2>
          <ul>
            {s.comoComprar.enabled ? (
              <li>
                <a href="#como-comprar">Cómo comprar</a>
              </li>
            ) : null}
            {s.preguntas.enabled ? (
              <li>
                <a href="#preguntas">Preguntas frecuentes</a>
              </li>
            ) : null}
            <li>
              <a href={panel.href}>{panel.label}</a>
            </li>
          </ul>
        </div>
        {hasContacts(brand.contacts) ? (
          <div>
            <h2 className="footer__h">Contacto</h2>
            <ContactList contacts={brand.contacts} />
            <Socials contacts={brand.contacts} />
          </div>
        ) : null}
      </div>
      <p className="footer__legal">
        © {year} {STORE_NAME} · {STORE_TAGLINE}
        {demo ? <span className="footer__demo">Tienda en modo demostración</span> : null}
      </p>
    </footer>
  );
}
