/** Datos del panel con TanStack Query: lecturas en caché y guardados que refrescan lo que cambió. */
import { QueryClient, useQuery } from '@tanstack/react-query';
import type { Brand, CategoryInput, ProductInput, Site } from '@/core/types';
import { getRepository } from '@/data';

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 20_000, refetchOnWindowFocus: true, retry: 1 } },
});

const b = () => getRepository();

export const useProducts = () => useQuery({ queryKey: ['products'], queryFn: async () => (await b()).products() });
export const useCategories = () =>
  useQuery({ queryKey: ['categories'], queryFn: async () => (await b()).categories() });
export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: async () => (await b()).settings() });

const refresh = (...keys: string[]) => Promise.all(keys.map((k) => queryClient.invalidateQueries({ queryKey: [k] })));

export async function saveProduct(p: ProductInput) {
  const saved = await (await b()).saveProduct(p);
  await refresh('products');
  return saved;
}

export async function deleteProduct(id: string) {
  await (await b()).deleteProduct(id);
  await refresh('products');
}

export async function saveCategory(c: CategoryInput) {
  const saved = await (await b()).saveCategory(c);
  await refresh('categories');
  return saved;
}

export async function deleteCategory(id: string) {
  await (await b()).deleteCategory(id);
  await refresh('categories', 'products');
}

export async function reorderCategories(ids: string[]) {
  await (await b()).reorderCategories(ids);
  await refresh('categories');
}

export async function saveBrand(brand: Brand) {
  const saved = await (await b()).saveBrand(brand);
  queryClient.setQueryData(['settings'], (old: { brand: Brand; site: Site } | undefined) =>
    old ? { ...old, brand: saved } : old,
  );
  await refresh('settings');
  return saved;
}

export async function saveSite(site: Site) {
  const saved = await (await b()).saveSite(site);
  queryClient.setQueryData(['settings'], (old: { brand: Brand; site: Site } | undefined) =>
    old ? { ...old, site: saved } : old,
  );
  return saved;
}

export async function upload(
  file: File,
  opts: { kind: 'image' | 'video'; folder: string; onProgress?: (p: number) => void },
) {
  return (await b()).upload(file, opts);
}
