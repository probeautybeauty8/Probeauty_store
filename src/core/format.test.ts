import { describe, expect, it } from 'vitest';
import { EMPTY_CONTACTS } from './site';
import {
  discountPercent,
  emphasisParts,
  fillContacts,
  instagramUrl,
  money,
  phoneDisplay,
  safeHref,
  slugify,
  socialLabel,
  waNumber,
  stockText,
} from './format';

describe('formatos', () => {
  it('precios en quetzales', () => {
    expect(money(85)).toBe('Q 85.00');
    expect(money(1250.5)).toBe('Q 1,250.50');
  });

  it('teléfonos de Guatemala', () => {
    expect(waNumber('5555-1234')).toBe('50255551234');
    expect(waNumber('+502 5555 1234')).toBe('50255551234');
    expect(phoneDisplay('55551234')).toBe('+502 5555 1234');
  });

  it('redes: usuario o enlace', () => {
    expect(instagramUrl('@probeauty')).toBe('https://instagram.com/probeauty');
    expect(socialLabel('https://instagram.com/probeauty')).toBe('@probeauty');
  });

  it('los contactos se insertan en cualquier texto', () => {
    const text = fillContacts('Escríbeme al {whatsapp} o a {correo}.', {
      ...EMPTY_CONTACTS,
      whatsapp: '55551234',
      email: 'hola@x.com',
    });
    expect(text).toBe('Escríbeme al +502 5555 1234 o a hola@x.com.');
  });

  it('énfasis con asteriscos', () => {
    expect(emphasisParts('Hola *mundo* lindo')).toEqual([
      { text: 'Hola ', em: false },
      { text: 'mundo', em: true },
      { text: ' lindo', em: false },
    ]);
  });

  it('descuento y direcciones amigables', () => {
    expect(discountPercent(80, 100)).toBe(20);
    expect(discountPercent(100, 80)).toBe(0);
    expect(slugify('Cuidado de la piel')).toBe('cuidado-de-la-piel');
  });

  it('enlaces seguros', () => {
    expect(safeHref('  https://wa.me/50255551234  ')).toBe('https://wa.me/50255551234');
    expect(safeHref('/login')).toBe('/login');
    expect(safeHref('#novedades')).toBe('#novedades');
    expect(safeHref('mailto:hola@probeauty.gt')).toBe('mailto:hola@probeauty.gt');
    expect(safeHref('javascript:alert(1)')).toBe('');
    expect(safeHref('JAVASCRIPT:alert(1)')).toBe('');
    expect(safeHref('data:text/html,hola')).toBe('');
    expect(safeHref('//otro-sitio.com')).toBe('');
    expect(safeHref('')).toBe('');
  });

  it('dice las piezas en singular y plural', () => {
    expect(stockText(12)).toBe('12 disponibles');
    expect(stockText(3)).toBe('¡Quedan 3!');
    expect(stockText(1)).toBe('¡Queda 1!');
    expect(stockText(2, true)).toBe('¡Quedan solo 2!');
    expect(stockText(1, true)).toBe('¡Queda solo 1!');
  });
});
