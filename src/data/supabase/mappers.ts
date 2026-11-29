/** Conversión entre las filas de Supabase (snake_case) y las entidades del dominio (camelCase). */
import type { Category, Product, ProductInput, Shade } from '@/core/types';

export interface ProductRow {
  id: string;
  name: string;
  brand: string | null;
  category_id: string | null;
  description: string | null;
  price: number | string | null;
  compare_at_price: number | string | null;
  shades: Shade[] | null;
  size: string | null;
  finish: string | null;
  skin_type: string | null;
  benefits: string | null;
  how_to_use: string | null;
  track_stock: boolean;
  show_quantity: boolean;
  stock: number | null;
  images: string[] | null;
  is_new: boolean;
  is_featured: boolean;
  published: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  visible: boolean;
  sort: number;
}

const num = (v: number | string | null): number | null => (v === null || v === '' ? null : Number(v));

export const productFromRow = (r: ProductRow): Product => ({
  id: r.id,
  name: r.name,
  brand: r.brand ?? '',
  categoryId: r.category_id,
  description: r.description ?? '',
  price: num(r.price),
  compareAtPrice: num(r.compare_at_price),
  shades: Array.isArray(r.shades) ? r.shades : [],
  size: r.size ?? '',
  finish: r.finish ?? '',
  skinType: r.skin_type ?? '',
  benefits: r.benefits ?? '',
  howToUse: r.how_to_use ?? '',
  trackStock: !!r.track_stock,
  showQuantity: !!r.show_quantity,
  stock: r.stock,
  images: r.images ?? [],
  isNew: !!r.is_new,
  isFeatured: !!r.is_featured,
  published: !!r.published,
  sort: r.sort ?? 0,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export const productToRow = (p: ProductInput) => ({
  name: p.name,
  brand: p.brand,
  category_id: p.categoryId,
  description: p.description,
  price: p.price,
  compare_at_price: p.compareAtPrice,
  shades: p.shades,
  size: p.size,
  finish: p.finish,
  skin_type: p.skinType,
  benefits: p.benefits,
  how_to_use: p.howToUse,
  track_stock: p.trackStock,
  show_quantity: p.showQuantity,
  stock: p.stock,
  images: p.images,
  is_new: p.isNew,
  is_featured: p.isFeatured,
  published: p.published,
});

export const categoryFromRow = (r: CategoryRow): Category => ({
  id: r.id,
  name: r.name,
  slug: r.slug,
  description: r.description ?? '',
  image: r.image ?? '',
  visible: !!r.visible,
  sort: r.sort ?? 0,
});
