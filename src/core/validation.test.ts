import { describe, expect, it } from 'vitest';
import { EMPTY_CONTACTS } from './site';
import type { ProductInput } from './types';
import { cleanContacts, cleanProduct, passwordProblem } from './validation';

const input = (over: Partial<ProductInput> = {}): ProductInput => ({
  name: 'Labial',
  brand: '',
  categoryId: null,
  description: '',
  price: null,
  compareAtPrice: null,
  shades: [],
  size: '',
  finish: '',
  skinType: '',
  benefits: '',
  howToUse: '',
  trackStock: false,
  showQuantity: false,
  stock: null,
  images: [],
  isNew: false,
  isFeatured: false,
  published: true,
  ...over,
});

describe('validación del producto', () => {
  it('solo el nombre es obligatorio', () => {
    expect(() => cleanProduct(input({ name: '  ' }))).toThrow('nombre');
    expect(cleanProduct(input()).name).toBe('Labial');
  });

  it('máximo 30 fotos', () => {
    const fotos = (n: number) => Array.from({ length: n }, (_, i) => `foto-${i + 1}.webp`);
    expect(cleanProduct(input({ images: fotos(30) })).images).toHaveLength(30);
    expect(() => cleanProduct(input({ images: fotos(31) }))).toThrow('30 fotos');
  });

  it('el precio anterior solo cuenta si es mayor', () => {
    expect(cleanProduct(input({ price: 100, compareAtPrice: 80 })).compareAtPrice).toBeNull();
    expect(cleanProduct(input({ price: 80, compareAtPrice: 100 })).compareAtPrice).toBe(100);
  });

  it('si se lleva la cuenta, una cantidad vacía es 0', () => {
    expect(cleanProduct(input({ trackStock: true, stock: null })).stock).toBe(0);
  });

  it('sin llevar la cuenta no se puede mostrar cuántas quedan', () => {
    expect(cleanProduct(input({ trackStock: false, showQuantity: true })).showQuantity).toBe(false);
    expect(cleanProduct(input({ trackStock: true, showQuantity: true, stock: 5 })).showQuantity).toBe(true);
  });

  it('quita tonos sin nombre y corrige colores inválidos', () => {
    const shades = cleanProduct(
      input({
        shades: [
          { name: '', hex: '#fff' },
          { name: 'Lila', hex: 'rojo' },
        ],
      }),
    ).shades;
    expect(shades).toEqual([{ name: 'Lila', hex: '#c9a3e6' }]);
  });
});

describe('validación de contactos', () => {
  it('rechaza un correo incompleto y un WhatsApp corto', () => {
    expect(() => cleanContacts({ ...EMPTY_CONTACTS, email: 'hola@' })).toThrow('correo');
    expect(() => cleanContacts({ ...EMPTY_CONTACTS, whatsapp: '123' })).toThrow('WhatsApp');
  });
});

describe('contraseña nueva', () => {
  it('pide 8 caracteres, sin espacios en las orillas, y que las dos coincidan', () => {
    expect(passwordProblem('corta', 'corta')).toMatch('8 caracteres');
    expect(passwordProblem(' conespacio', ' conespacio')).toMatch('espacios');
    expect(passwordProblem('Labial2026', 'Labial2025')).toMatch('no coinciden');
    expect(passwordProblem('x'.repeat(73), 'x'.repeat(73))).toMatch('72');
    expect(passwordProblem('Labial2026', 'Labial2026')).toBeNull();
  });
});
