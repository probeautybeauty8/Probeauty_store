import { describe, expect, it } from 'vitest';
import { addLine, isSoldOut, maxQty, setQty, shownStock, syncLines } from './cart';
import type { Product } from './types';

const product = (over: Partial<Product> = {}): Product => ({
  id: 'p1',
  name: 'Labial',
  brand: '',
  categoryId: null,
  description: '',
  price: 85,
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
  images: ['/a.webp'],
  isNew: false,
  isFeatured: false,
  published: true,
  sort: 0,
  createdAt: '',
  updatedAt: '',
  ...over,
});

describe('bolsa', () => {
  it('agrega y suma en la misma línea si es el mismo tono', () => {
    const p = product();
    const lines = addLine(addLine([], p, 'Lila', 1), p, 'Lila', 2);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.qty).toBe(3);
  });

  it('separa las líneas por tono', () => {
    const p = product();
    expect(addLine(addLine([], p, 'Lila', 1), p, 'Ciruela', 1)).toHaveLength(2);
  });

  it('limita la bolsa si se lleva la cuenta, aunque no se muestre el número', () => {
    const limited = product({ trackStock: true, showQuantity: false, stock: 2 });
    expect(maxQty(limited)).toBe(2);
    expect(addLine([], limited, '', 5)[0]?.qty).toBe(2);
    expect(maxQty(product({ trackStock: false, stock: 2 }))).toBe(99);
  });

  it('con la cuenta y 0 piezas está agotado; sin la cuenta, nunca', () => {
    expect(isSoldOut(product({ trackStock: true, showQuantity: false, stock: 0 }))).toBe(true);
    expect(isSoldOut(product({ trackStock: false, stock: 0 }))).toBe(false);
  });

  it('la tienda dice cuántas quedan solo si la dueña lo eligió y quedan piezas', () => {
    expect(shownStock(product({ trackStock: true, showQuantity: true, stock: 4 }))).toBe(4);
    expect(shownStock(product({ trackStock: true, showQuantity: false, stock: 4 }))).toBeNull();
    expect(shownStock(product({ trackStock: false, showQuantity: true, stock: 4 }))).toBeNull();
    expect(shownStock(product({ trackStock: true, showQuantity: true, stock: 0 }))).toBeNull();
  });

  it('cantidad 0 quita la línea', () => {
    const lines = addLine([], product(), '', 1);
    expect(setQty(lines, lines[0]!.key, 0)).toEqual([]);
  });

  it('se pone al día con el catálogo: quita ocultos y actualiza precio', () => {
    const lines = addLine(addLine([], product(), '', 1), product({ id: 'p2' }), '', 1);
    const synced = syncLines(lines, [product({ price: 99 }), product({ id: 'p2', published: false })]);
    expect(synced).toHaveLength(1);
    expect(synced[0]?.price).toBe(99);
  });
});
