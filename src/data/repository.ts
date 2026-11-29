/** Contrato de datos: lo cumplen el motor de demostración (navegador) y el de Supabase. */
import type { AdminUser, Brand, Category, CategoryInput, Product, ProductInput, Site, Storefront } from '@/core/types';

export type MediaKind = 'image' | 'video';

export interface UploadOptions {
  kind: MediaKind;
  /** Subcarpeta: productos, categorias, sitio, logo. */
  folder: string;
  onProgress?: (fraction: number) => void;
}

export interface Repository {
  mode: 'demo' | 'supabase';
  /** Catálogo publicado, categorías visibles, marca y secciones (la tienda). */
  storefront(): Promise<Storefront>;

  session(): Promise<AdminUser | null>;
  signIn(email: string, password: string): Promise<AdminUser>;
  signOut(): Promise<void>;
  /** Cambia la contraseña de la sesión abierta; pide la actual para confirmar que es ella. */
  changePassword(current: string, next: string): Promise<void>;
  /** Envía al correo un enlace para elegir una contraseña nueva (si el correo no existe, no dice nada). */
  requestPasswordReset(email: string): Promise<void>;
  /** Con el enlace del correo ya abierto: guarda la contraseña nueva y deja la sesión iniciada. */
  completePasswordReset(next: string): Promise<AdminUser>;

  products(): Promise<Product[]>;
  saveProduct(p: ProductInput): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  categories(): Promise<Category[]>;
  saveCategory(c: CategoryInput): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  reorderCategories(ids: string[]): Promise<void>;

  settings(): Promise<{ brand: Brand; site: Site }>;
  saveBrand(b: Brand): Promise<Brand>;
  saveSite(s: Site): Promise<Site>;

  /** Sube una foto o video y devuelve su dirección. */
  upload(file: File, opts: UploadOptions): Promise<string>;
}
