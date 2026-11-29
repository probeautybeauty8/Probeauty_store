/** Encabezado de vidrio con logo, secciones, WhatsApp, inicio de sesión y bolsa (menú en celular). */
import { useEffect, useState } from 'react';
import { Menu, UserRound } from 'lucide-react';
import { STORE_NAME } from '@/core/config';
import type { Brand, Site } from '@/core/types';
import { greetingMessage, waLink } from '@/core/whatsapp';
import { Logo } from '@/shared/brand/Logo';
import { WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { Sheet } from '@/shared/ui/Sheet';
import { BagButton } from '@/features/storefront/components/BagButton';
import { ContactList, Socials } from '@/features/storefront/components/ContactInfo';
import { navLinks } from '@/features/storefront/navigation';
import { usePanelLink } from '@/features/storefront/panel-link';

export function Header({ brand, site }: { brand: Brand; site: Site }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 12);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  const links = navLinks(site);
  const panel = usePanelLink();
  const wa = waLink(brand.contacts.whatsapp, greetingMessage());
  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav__bar glass">
        <a className="nav__logo" href="#inicio" aria-label={`${STORE_NAME}, inicio`}>
          <Logo logoUrl={brand.logoUrl} />
        </a>
        <nav className="nav__links" aria-label="Secciones">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav__actions">
          {wa ? (
            <a className="nav__wa" href={wa} target="_blank" rel="noopener" aria-label="Escríbeme por WhatsApp">
              <WhatsAppIcon />
              <span>Escríbeme</span>
            </a>
          ) : null}
          <a className="nav__login" href={panel.href}>
            <UserRound />
            <span>{panel.label}</span>
          </a>
          <BagButton />
          <button type="button" className="icon-btn nav__menu" onClick={() => setMenu(true)} aria-label="Abrir menú">
            <Menu />
          </button>
        </div>
      </div>
      <Sheet open={menu} onClose={() => setMenu(false)} label="Menú" className="menu" width={420}>
        <nav className="menu__links" aria-label="Secciones">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setMenu(false)}>
              {l.label}
            </a>
          ))}
          <a href={panel.href}>{panel.label}</a>
        </nav>
        <ContactList contacts={brand.contacts} />
        <Socials contacts={brand.contacts} />
      </Sheet>
    </header>
  );
}
