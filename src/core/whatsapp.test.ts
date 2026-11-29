import { describe, expect, it } from 'vitest';
import type { CartLine } from './types';
import { cartTotals, orderMessage, productMessage, waLink } from './whatsapp';

const line = (over: Partial<CartLine>): CartLine => ({
  key: 'a::',
  productId: 'a',
  name: 'Labial mate Velvet',
  shade: '',
  qty: 1,
  price: 85,
  image: '',
  ...over,
});

describe('mensaje del pedido', () => {
  it('lista productos, tonos, cantidades, subtotales y el total', () => {
    const msg = orderMessage(
      [line({ shade: 'Lila suave', qty: 2 }), line({ key: 'b::', productId: 'b', name: 'Gloss Cristal', price: 65 })],
      {
        customerName: 'Ana',
        note: 'Es para regalo',
      },
    );
    expect(msg).toContain('¡Hola, Pro Beauty! 💜');
    expect(msg).toContain('1. *Labial mate Velvet* · tono Lila suave');
    expect(msg).toContain('2 × Q 85.00 = *Q 170.00*');
    expect(msg).toContain('✨ *Total:* Q 235.00');
    expect(msg).toContain('👤 *A nombre de:* Ana');
    expect(msg).toContain('📝 *Nota:* Es para regalo');
    expect(msg.trim().endsWith('🌸')).toBe(true);
  });

  it('marca los productos sin precio como «por confirmar»', () => {
    const msg = orderMessage([line({}), line({ key: 'c::', productId: 'c', name: 'Base', price: null })]);
    expect(msg).toContain('1 × precio por confirmar');
    expect(msg).toContain('_Más un producto con precio por confirmar._');
  });

  it('sin precios, el total es «por confirmar»', () => {
    expect(orderMessage([line({ price: null })])).toContain('✨ *Total:* por confirmar');
  });

  it('cuenta piezas y productos pendientes', () => {
    expect(cartTotals([line({ qty: 3 }), line({ price: null, qty: 2 })])).toEqual({
      total: 255,
      pieces: 5,
      pending: 1,
    });
  });
});

describe('enlace de WhatsApp', () => {
  it('agrega el código de país a un número de 8 dígitos y codifica el texto', () => {
    expect(waLink('5555 1234', 'Hola 💜')).toBe(`https://wa.me/50255551234?text=${encodeURIComponent('Hola 💜')}`);
  });

  it('sin número no hay enlace', () => {
    expect(waLink('', 'Hola')).toBe('');
  });

  it('pregunta por un producto con su tono', () => {
    expect(productMessage({ name: 'Gloss Cristal' }, 'Lavanda')).toContain('*Gloss Cristal* en el tono *Lavanda*');
  });
});
