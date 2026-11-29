/** Contactos y redes de Configuración, tal como se muestran en la página. */
import { type ReactNode } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { facebookUrl, instagramUrl, phoneDisplay, socialLabel, tiktokUrl, waNumber } from '@/core/format';
import type { Contacts } from '@/core/types';
import { greetingMessage, waLink } from '@/core/whatsapp';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from '@/shared/ui/BrandIcons';

export function Socials({ contacts }: { contacts: Contacts }) {
  const items = [
    contacts.instagram && {
      href: instagramUrl(contacts.instagram),
      label: `Instagram ${socialLabel(contacts.instagram)}`,
      Icon: InstagramIcon,
    },
    contacts.facebook && { href: facebookUrl(contacts.facebook), label: 'Facebook', Icon: FacebookIcon },
    contacts.tiktok && {
      href: tiktokUrl(contacts.tiktok),
      label: `TikTok ${socialLabel(contacts.tiktok)}`,
      Icon: TikTokIcon,
    },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof InstagramIcon }[];
  if (!items.length) return null;
  return (
    <div className="socials">
      {items.map(({ href, label, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener" aria-label={label} className="socials__link">
          <Icon />
        </a>
      ))}
    </div>
  );
}

export function ContactList({ contacts }: { contacts: Contacts }) {
  const wa = waNumber(contacts.whatsapp);
  const phone = waNumber(contacts.phone);
  const rows = [
    wa && { icon: <WhatsAppIcon />, text: phoneDisplay(wa), href: waLink(wa, greetingMessage()), ext: true },
    phone && phone !== wa && { icon: <Phone />, text: phoneDisplay(phone), href: `tel:+${phone}` },
    contacts.email && { icon: <Mail />, text: contacts.email, href: `mailto:${contacts.email}` },
    contacts.address && { icon: <MapPin />, text: contacts.address },
    contacts.hours && { icon: <Clock />, text: contacts.hours },
  ].filter(Boolean) as { icon: ReactNode; text: string; href?: string; ext?: boolean }[];
  if (!rows.length) return null;
  return (
    <ul className="contacts">
      {rows.map((r) => (
        <li key={r.text}>
          {r.icon}
          {r.href ? (
            <a href={r.href} {...(r.ext ? { target: '_blank', rel: 'noopener' } : {})}>
              {r.text}
            </a>
          ) : (
            <span>{r.text}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** ¿Hay algún contacto configurado? */
export const hasContacts = (c: Contacts): boolean => Object.values(c).some((v) => String(v).trim());
