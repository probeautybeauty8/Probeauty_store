/** Formatos de la tienda: precios en quetzales, teléfonos, enlaces de redes y textos con contactos. */
import { COUNTRY } from '@/core/config';
import type { Contacts } from '@/core/types';

const moneyFmt = new Intl.NumberFormat(COUNTRY.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 85 → «Q 85.00». */
export const money = (n: number): string => `${COUNTRY.symbol} ${moneyFmt.format(n)}`;

/** Solo los dígitos de un teléfono. */
export const digits = (s: string | null | undefined): string => String(s ?? '').replace(/\D/g, '');

/**
 * Número listo para WhatsApp (wa.me): con código de país.
 * «5555 1234» → «50255551234»; «+502 5555-1234» → «50255551234».
 */
export function waNumber(raw: string | null | undefined): string {
  const d = digits(raw);
  if (!d) return '';
  return d.length === 8 ? `${COUNTRY.code}${d}` : d;
}

/** «50255551234» → «+502 5555 1234» (Guatemala); otros países: +código y grupos de 4. */
export function phoneDisplay(raw: string | null | undefined): string {
  const d = waNumber(raw);
  if (!d) return '';
  if (d.length <= 8) return `${d.slice(0, d.length - 4)} ${d.slice(-4)}`.trim();
  // Código de país + últimos 8 dígitos en dos grupos de 4: «+502 5555 1234», «+52 55 1234 5678»
  const pais = d.slice(0, d.length - 8);
  const resto = d.slice(-8);
  return `+${pais} ${resto.slice(0, 4)} ${resto.slice(4)}`;
}

const handle = (s: string) => s.trim().replace(/^@/, '');

/** Usuario o enlace de Instagram → enlace. */
export function instagramUrl(v: string): string {
  const s = v.trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return `https://instagram.com/${handle(s)}`;
}

export function facebookUrl(v: string): string {
  const s = v.trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return `https://facebook.com/${handle(s)}`;
}

export function tiktokUrl(v: string): string {
  const s = v.trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return `https://www.tiktok.com/@${handle(s)}`;
}

/** Nombre corto para mostrar una red: «@probeauty». */
export function socialLabel(v: string): string {
  const s = v.trim();
  if (!s) return '';
  const m = /^https?:\/\/(?:www\.)?[^/]+\/@?([^/?#]+)/i.exec(s);
  return `@${m?.[1] ?? handle(s)}`;
}

/** Reemplaza {whatsapp}, {telefono}, {correo}, {instagram}, {facebook} y {tiktok} por los contactos. */
export function fillContacts(text: string, c: Contacts): string {
  const phone = phoneDisplay(c.phone || c.whatsapp);
  const map: Record<string, string> = {
    whatsapp: phoneDisplay(c.whatsapp) || 'WhatsApp',
    telefono: phone || 'nuestro teléfono',
    correo: c.email || 'nuestro correo',
    instagram: c.instagram ? socialLabel(c.instagram) : 'Instagram',
    facebook: c.facebook ? socialLabel(c.facebook) : 'Facebook',
    tiktok: c.tiktok ? socialLabel(c.tiktok) : 'TikTok',
  };
  return text.replace(
    /\{(whatsapp|telefono|correo|instagram|facebook|tiktok)\}/gi,
    (_, k: string) => map[k.toLowerCase()] ?? '',
  );
}

/** «Labios y boca» → «labios-y-boca». */
export function slugify(s: string): string {
  return (
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'categoria'
  );
}

/** Divide «Hola *mundo*» en partes normales y enfatizadas. */
export function emphasisParts(text: string): { text: string; em: boolean }[] {
  const parts: { text: string; em: boolean }[] = [];
  const re = /\*([^*]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), em: false });
    parts.push({ text: m[1] ?? '', em: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), em: false });
  return parts;
}

/** Quita los asteriscos de énfasis (para títulos de pestaña o mensajes). */
export const plainText = (text: string): string => text.replace(/\*([^*]+)\*/g, '$1');

/** Descuento redondeado: 100 → 80 = 20. */
export function discountPercent(price: number | null, compareAt: number | null): number {
  if (!price || !compareAt || compareAt <= price) return 0;
  return Math.round((1 - price / compareAt) * 100);
}

export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** Lo que la tienda dice de las piezas: «12 disponibles» o, con pocas, «¡Quedan 3!» y «¡Queda 1!». */
export function stockText(n: number, long = false): string {
  if (n > 3) return `${n} disponibles`;
  const solo = long ? ' solo' : '';
  return n === 1 ? `¡Queda${solo} 1!` : `¡Quedan${solo} ${n}!`;
}

/**
 * Enlace seguro para un botón o imagen: https://…, una ruta de la página (/…), una sección (#…),
 * correo o teléfono. Cualquier otra cosa (javascript:, data:…) se descarta.
 */
export function safeHref(raw: string | null | undefined): string {
  const v = String(raw ?? '').trim();
  return /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*|#[\w-]*|mailto:[^\s]+|tel:[+\d\s-]+)$/i.test(v) ? v : '';
}
