/** Validación de lo que se guarda desde el panel. Devuelve mensajes claros en español. */
import { MAX_IMAGES } from '@/core/config';
import type { CategoryInput, Contacts, ProductInput, Shade } from '@/core/types';

const HEX = /^#[0-9a-f]{6}$/i;

export function cleanShades(shades: Shade[]): Shade[] {
  return shades
    .map((s) => ({ name: s.name.trim(), hex: HEX.test(s.hex) ? s.hex.toLowerCase() : '#c9a3e6' }))
    .filter((s) => s.name);
}

/** Limpia y valida un producto. Lanza un Error con el motivo si algo no cuadra. */
export function cleanProduct(p: ProductInput): ProductInput {
  const name = p.name.trim();
  if (!name) throw new Error('Escribe el nombre del producto.');
  if (p.images.length > MAX_IMAGES) throw new Error(`Puedes subir hasta ${MAX_IMAGES} fotos por producto.`);
  const price = p.price === null || Number.isNaN(p.price) ? null : Math.round(p.price * 100) / 100;
  if (price !== null && price < 0) throw new Error('El precio no puede ser negativo.');
  let compareAt =
    p.compareAtPrice === null || Number.isNaN(p.compareAtPrice) ? null : Math.round(p.compareAtPrice * 100) / 100;
  if (compareAt !== null && (price === null || compareAt <= price)) compareAt = null;
  const stock = p.stock === null || Number.isNaN(p.stock) ? null : Math.max(0, Math.floor(p.stock));
  return {
    ...p,
    name,
    brand: p.brand.trim(),
    description: p.description.trim(),
    price,
    compareAtPrice: compareAt,
    shades: cleanShades(p.shades),
    size: p.size.trim(),
    finish: p.finish.trim(),
    skinType: p.skinType.trim(),
    benefits: p.benefits.trim(),
    howToUse: p.howToUse.trim(),
    stock: p.showQuantity ? (stock ?? 0) : stock,
    images: p.images.filter(Boolean).slice(0, MAX_IMAGES),
  };
}

export function cleanCategory(c: CategoryInput): CategoryInput {
  const name = c.name.trim();
  if (!name) throw new Error('Escribe el nombre de la categoría.');
  return { ...c, name, description: c.description.trim() };
}

/** Contactos sin espacios sobrantes; el correo debe tener forma de correo. */
export function cleanContacts(c: Contacts): Contacts {
  const out = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, String(v ?? '').trim()])) as unknown as Contacts;
  if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email))
    throw new Error('Revisa el correo: parece incompleto.');
  const wa = out.whatsapp.replace(/\D/g, '');
  if (out.whatsapp && wa.length < 8) throw new Error('El número de WhatsApp debe tener al menos 8 dígitos.');
  return out;
}
