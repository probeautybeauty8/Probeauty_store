import { describe, expect, it } from 'vitest';
import { EMPTY_CONTACTS } from './site';
import type { ProductInput } from './types';
import { cleanContacts, cleanProduct } from './validation';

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

  it('máximo 5 fotos', () => {
    expect(() => cleanProduct(input({ images: ['1', '2', '3', '4', '5', '6'] }))).toThrow('5 fotos');
  });

  it('el precio anterior solo cuenta si es mayor', () => {
    expect(cleanProduct(input({ price: 100, compareAtPrice: 80 })).compareAtPrice).toBeNull();
    expect(cleanProduct(input({ price: 80, compareAtPrice: 100 })).compareAtPrice).toBe(100);
  });

  it('con la cantidad visible, una cantidad vacía es 0', () => {
    expect(cleanProduct(input({ showQuantity: true, stock: null })).stock).toBe(0);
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
