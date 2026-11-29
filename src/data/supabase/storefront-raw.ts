/**
 * La respuesta de la función storefront() de Supabase convertida en la tienda. La usan el repositorio y la
 * lectura adelantada de index.astro (que no carga supabase-js). Sin dependencias pesadas.
 */
import { mergeBrand, mergeSite } from '@/core/site';
import type { Storefront } from '@/core/types';
import { type CategoryRow, type ProductRow, categoryFromRow, productFromRow } from '@/data/supabase/mappers';

export interface StorefrontRaw {
  brand: unknown;
  site: unknown;
  categories: CategoryRow[] | null;
  products: ProductRow[] | null;
}

export function storefrontFromRaw(data: StorefrontRaw): Storefront {
  return {
    brand: mergeBrand(data.brand),
    site: mergeSite(data.site),
    categories: (data.categories ?? []).map(categoryFromRow),
    products: (data.products ?? []).map(productFromRow),
  };
}
