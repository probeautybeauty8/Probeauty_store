/**
 * Motor de DEMOSTRACIÓN: guarda catálogo, secciones, marca, fotos y videos en el navegador (IndexedDB).
 * Sirve para revisar la tienda y el panel sin cuentas. Los cambios solo existen en este navegador.
 */
import { DEMO_SESSION_KEY } from '@/data/session-hint';
import { slugify } from '@/core/format';
import { DEFAULT_BRAND, DEFAULT_SITE, mergeBrand, mergeSite } from '@/core/site';
import type { Brand, Category, CategoryInput, Product, ProductInput, Site } from '@/core/types';
import { cleanCategory, cleanContacts, cleanProduct } from '@/core/validation';
import { idbGet, idbSet } from '@/data/demo/idb';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/data/demo/seed';
import { compressImage, validateFile } from '@/data/media/images';
import { saveLocalMedia } from '@/data/media/local-media';
import type { Repository } from '@/data/repository';

const SEED_KEY = 'semilla-v1';
const SESSION_KEY = DEMO_SESSION_KEY;

/** Avisa a las otras pestañas (la tienda abierta) que algo cambió. */
function notify(): void {
  try {
    new BroadcastChannel('probeauty').postMessage({ type: 'cambio' });
  } catch {
    /* navegadores sin BroadcastChannel: la tienda se actualiza al recargar */
  }
}

let seeding: Promise<void> | null = null;
function ensureSeed(): Promise<void> {
  seeding ??= (async () => {
    if (await idbGet<boolean>(SEED_KEY)) return;
    await idbSet('categories', DEMO_CATEGORIES);
    await idbSet('products', DEMO_PRODUCTS);
    await idbSet('brand', DEFAULT_BRAND);
    await idbSet('site', DEFAULT_SITE);
    await idbSet(SEED_KEY, true);
  })();
  return seeding;
}

async function read<T>(key: string, fallback: T): Promise<T> {
  await ensureSeed();
  return (await idbGet<T>(key)) ?? fallback;
}

const byCategoryOrder = (a: Category, b: Category) => a.sort - b.sort;
const newestFirst = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);

export function createDemoRepository(): Repository {
  return {
    mode: 'demo',

    async storefront() {
      const [brand, site, categories, products] = await Promise.all([
        read<Brand>('brand', DEFAULT_BRAND),
        read<Site>('site', DEFAULT_SITE),
        read<Category[]>('categories', []),
        read<Product[]>('products', []),
      ]);
      return {
        brand: mergeBrand(brand),
        site: mergeSite(site),
        categories: categories.filter((c) => c.visible).sort(byCategoryOrder),
        products: products.filter((p) => p.published).sort(newestFirst),
      };
    },

    async session() {
      try {
        const email = localStorage.getItem(SESSION_KEY);
        return email ? { email } : null;
      } catch {
        return null;
      }
    },

    async signIn(email, password) {
      const e = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Escribe un correo válido.');
      if (password.length < 4) throw new Error('La contraseña debe tener al menos 4 caracteres.');
      localStorage.setItem(SESSION_KEY, e);
      return { email: e };
    },

    async signOut() {
      localStorage.removeItem(SESSION_KEY);
    },

    // En demostración no hay contraseñas guardadas ni correos: solo se revisa que haya sesión
    async changePassword() {
      if (!localStorage.getItem(SESSION_KEY)) throw new Error('Tu sesión se cerró. Vuelve a entrar.');
    },

    async requestPasswordReset() {},

    async completePasswordReset() {
      const email = localStorage.getItem(SESSION_KEY);
      if (!email) throw new Error('En modo demostración no se envían correos: entra con cualquier contraseña.');
      return { email };
    },

    async products() {
      return (await read<Product[]>('products', [])).sort(newestFirst);
    },

    async saveProduct(input: ProductInput) {
      const p = cleanProduct(input);
      const list = await read<Product[]>('products', []);
      const now = new Date().toISOString();
      const existing = p.id ? list.find((x) => x.id === p.id) : undefined;
      const saved: Product = existing
        ? { ...existing, ...p, id: existing.id, sort: existing.sort, createdAt: existing.createdAt, updatedAt: now }
        : { ...p, id: crypto.randomUUID(), sort: list.length, createdAt: now, updatedAt: now };
      const next = existing ? list.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...list];
      await idbSet('products', next);
      notify();
      return saved;
    },

    async deleteProduct(id) {
      const list = await read<Product[]>('products', []);
      await idbSet(
        'products',
        list.filter((p) => p.id !== id),
      );
      notify();
    },

    async categories() {
      return (await read<Category[]>('categories', [])).sort(byCategoryOrder);
    },

    async saveCategory(input: CategoryInput) {
      const c = cleanCategory(input);
      const list = await read<Category[]>('categories', []);
      const existing = c.id ? list.find((x) => x.id === c.id) : undefined;
      const taken = new Set(list.filter((x) => x.id !== c.id).map((x) => x.slug));
      let slug = slugify(c.name);
      for (let i = 2; taken.has(slug); i++) slug = `${slugify(c.name)}-${i}`;
      const saved: Category = existing
        ? { ...existing, ...c, id: existing.id, slug, sort: existing.sort }
        : { ...c, id: crypto.randomUUID(), slug, sort: list.length };
      await idbSet('categories', existing ? list.map((x) => (x.id === saved.id ? saved : x)) : [...list, saved]);
      notify();
      return saved;
    },

    async deleteCategory(id) {
      const [cats, prods] = await Promise.all([read<Category[]>('categories', []), read<Product[]>('products', [])]);
      await idbSet(
        'categories',
        cats.filter((c) => c.id !== id),
      );
      await idbSet(
        'products',
        prods.map((p) => (p.categoryId === id ? { ...p, categoryId: null } : p)),
      );
      notify();
    },

    async reorderCategories(ids) {
      const cats = await read<Category[]>('categories', []);
      const pos = new Map(ids.map((id, i) => [id, i]));
      await idbSet(
        'categories',
        cats.map((c) => ({ ...c, sort: pos.get(c.id) ?? c.sort })),
      );
      notify();
    },

    async settings() {
      const [brand, site] = await Promise.all([read<Brand>('brand', DEFAULT_BRAND), read<Site>('site', DEFAULT_SITE)]);
      return { brand: mergeBrand(brand), site: mergeSite(site) };
    },

    async saveBrand(b) {
      const brand: Brand = { logoUrl: b.logoUrl.trim(), contacts: cleanContacts(b.contacts) };
      await idbSet('brand', brand);
      notify();
      return brand;
    },

    async saveSite(s) {
      const site = mergeSite(s);
      await idbSet('site', site);
      notify();
      return site;
    },

    async upload(file, { kind, onProgress }) {
      validateFile(file, kind, true);
      onProgress?.(0.1);
      const body = kind === 'image' ? await compressImage(file) : file;
      onProgress?.(0.7);
      const url = await saveLocalMedia(body);
      onProgress?.(1);
      return url;
    },
  };
}
