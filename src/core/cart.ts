/** Reglas puras de la bolsa (sin navegador): agregar, cambiar cantidad, quitar y sincronizar con el catálogo. */
import type { CartLine, Product } from '@/core/types';

export const lineKey = (productId: string, shade: string): string => `${productId}::${shade}`;

/** Cuántas piezas se pueden pedir de un producto (solo limita si se lleva la cuenta, aunque no se muestre). */
export function maxQty(p: Pick<Product, 'trackStock' | 'stock'> | undefined): number {
  if (!p || !p.trackStock || p.stock === null) return 99;
  return Math.max(0, Math.floor(p.stock));
}

export const isSoldOut = (p: Pick<Product, 'trackStock' | 'stock'>): boolean =>
  p.trackStock && p.stock !== null && p.stock <= 0;

/** Las piezas que la tienda puede decir («12 disponibles»): solo si la dueña eligió mostrarlas y quedan. */
export const shownStock = (p: Pick<Product, 'trackStock' | 'showQuantity' | 'stock'>): number | null =>
  p.trackStock && p.showQuantity && p.stock !== null && p.stock > 0 ? p.stock : null;

export function addLine(lines: CartLine[], p: Product, shade: string, qty: number): CartLine[] {
  const key = lineKey(p.id, shade);
  const limit = maxQty(p);
  const existing = lines.find((l) => l.key === key);
  if (existing) {
    return lines.map((l) => (l.key === key ? { ...l, qty: Math.min(limit, l.qty + qty) } : l));
  }
  const q = Math.min(limit, Math.max(1, qty));
  if (q <= 0) return lines;
  return [...lines, { key, productId: p.id, name: p.name, shade, qty: q, price: p.price, image: p.images[0] ?? '' }];
}

export function setQty(lines: CartLine[], key: string, qty: number, p?: Product): CartLine[] {
  const limit = maxQty(p);
  if (qty <= 0) return lines.filter((l) => l.key !== key);
  return lines.map((l) => (l.key === key ? { ...l, qty: Math.min(limit, Math.floor(qty)) } : l));
}

export const removeLine = (lines: CartLine[], key: string): CartLine[] => lines.filter((l) => l.key !== key);

/**
 * Pone la bolsa al día con el catálogo: quita productos que ya no están publicados,
 * actualiza nombre, precio y foto, y respeta la cantidad disponible.
 */
export function syncLines(lines: CartLine[], products: Product[]): CartLine[] {
  const byId = new Map(products.map((p) => [p.id, p]));
  const out: CartLine[] = [];
  for (const l of lines) {
    const p = byId.get(l.productId);
    if (!p || !p.published) continue;
    const qty = Math.min(maxQty(p), l.qty);
    if (qty <= 0) continue;
    out.push({ ...l, name: p.name, price: p.price, image: p.images[0] ?? l.image, qty });
  }
  return out;
}
