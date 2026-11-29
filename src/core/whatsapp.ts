/**
 * Mensajes de WhatsApp: el pedido completo de la bolsa y la pregunta por un producto.
 * Usan el formato de WhatsApp (*negrita*, _cursiva_) para que lleguen ordenados y fáciles de leer.
 */
import { STORE_NAME } from '@/core/config';
import { money, waNumber } from '@/core/format';
import type { CartLine, Product } from '@/core/types';

export interface OrderDetails {
  customerName?: string;
  note?: string;
}

/** Total de las líneas con precio y cuántas quedan «por confirmar». */
export function cartTotals(lines: CartLine[]): { total: number; pieces: number; pending: number } {
  let total = 0;
  let pieces = 0;
  let pending = 0;
  for (const l of lines) {
    pieces += l.qty;
    if (l.price === null) pending += 1;
    else total += l.price * l.qty;
  }
  return { total: Math.round(total * 100) / 100, pieces, pending };
}

/** El mensaje del pedido, bonito y ordenado. */
export function orderMessage(lines: CartLine[], details: OrderDetails = {}): string {
  const { total, pending } = cartTotals(lines);
  const out: string[] = [
    `¡Hola, ${STORE_NAME}! 💜`,
    '',
    'Me encantaron estos productos y quiero hacer mi pedido:',
    '',
    '🛍️ *Mi pedido*',
  ];
  lines.forEach((l, i) => {
    const tono = l.shade ? ` · tono ${l.shade}` : '';
    out.push(`${i + 1}. *${l.name}*${tono}`);
    out.push(
      l.price === null
        ? `    ${l.qty} × precio por confirmar`
        : `    ${l.qty} × ${money(l.price)} = *${money(l.price * l.qty)}*`,
    );
  });
  out.push('');
  if (total > 0) {
    out.push(`✨ *Total:* ${money(total)}`);
    if (pending) out.push(`_Más ${pending === 1 ? 'un producto' : `${pending} productos`} con precio por confirmar._`);
  } else {
    out.push('✨ *Total:* por confirmar');
  }
  const name = details.customerName?.trim();
  const note = details.note?.trim();
  if (name || note) out.push('');
  if (name) out.push(`👤 *A nombre de:* ${name}`);
  if (note) out.push(`📝 *Nota:* ${note}`);
  out.push('', '¿Me confirmas la disponibilidad y cómo hacemos la entrega? ¡Muchas gracias! 🌸');
  return out.join('\n');
}

/** Pregunta por un producto desde su ficha. */
export function productMessage(p: Pick<Product, 'name'>, shade?: string): string {
  const tono = shade ? ` en el tono *${shade}*` : '';
  return `¡Hola, ${STORE_NAME}! 💜\n\nMe interesa *${p.name}*${tono}. ¿Me cuentas un poco más? ✨`;
}

/** Saludo general (botón «Escríbeme»). */
export const greetingMessage = (): string =>
  `¡Hola, ${STORE_NAME}! 💜 Quiero que me ayudes a elegir unos productos. ✨`;

/** Enlace que abre WhatsApp con el mensaje escrito. Vacío si no hay número configurado. */
export function waLink(number: string, text: string): string {
  const n = waNumber(number);
  if (!n) return '';
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
