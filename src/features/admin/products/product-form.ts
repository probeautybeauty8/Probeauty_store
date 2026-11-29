/** Formulario de producto: valores iniciales, conversión y sugerencias. */
import type { Product, ProductInput } from '@/core/types';

export const FINISHES = ['Mate', 'Satinado', 'Natural', 'Glow', 'Brillante', 'Metálico', 'Cremoso'];

export const SKINS = ['Todo tipo de piel', 'Seca', 'Grasa', 'Mixta', 'Sensible', 'Madura'];

export const emptyProduct = (): ProductInput => ({
  name: '',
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
  isNew: true,
  isFeatured: false,
  published: true,
});

export const toInput = (p: Product): ProductInput => {
  const { createdAt: _c, updatedAt: _u, sort: _s, ...rest } = p;
  return rest;
};
