/** Repositorio de Supabase: la tienda lee con storefront(); el panel escribe en las tablas (RLS: solo administradoras). */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { slugify } from '@/core/format';
import { mergeBrand, mergeSite } from '@/core/site';
import type { Brand, CategoryInput, Site, Storefront } from '@/core/types';
import { cleanCategory, cleanContacts, cleanProduct } from '@/core/validation';
import { cloudinaryUpload, type SignedUpload } from '@/data/media/cloudinary';
import { compressImage, MAX_SIDE, validateFile } from '@/data/media/images';
import { withStoreNotice } from '@/data/notify';
import type { Repository } from '@/data/repository';
import { SESSION_STORAGE_KEY } from '@/data/session-hint';
import {
  type CategoryRow,
  type ProductRow,
  categoryFromRow,
  productFromRow,
  productToRow,
} from '@/data/supabase/mappers';

/** Traduce los errores más comunes de Supabase a mensajes claros. */
function explain(error: { message?: string; code?: string } | null): Error {
  const msg = error?.message ?? 'Error desconocido';
  if (/Invalid login credentials/i.test(msg)) return new Error('El correo o la contraseña no coinciden.');
  if (/Email not confirmed/i.test(msg)) return new Error('Confirma tu correo antes de entrar.');
  if (/should be different from the old/i.test(msg))
    return new Error('La contraseña nueva debe ser distinta de la actual.');
  if (/Password should be at least|weak|pwned|easy to guess/i.test(msg))
    return new Error('Esa contraseña es muy corta o fácil de adivinar. Elige otra.');
  if (/rate limit|you can only request this|over_email_send_rate_limit/i.test(msg))
    return new Error('Ya se envió un correo hace poco. Espera unos minutos e intenta de nuevo.');
  if (/Auth session missing|JWT expired|invalid JWT/i.test(msg))
    return new Error('El enlace ya venció o ya se usó. Pide uno nuevo.');
  if (/row-level security|permission denied|42501/i.test(msg) || error?.code === '42501')
    return new Error('Tu cuenta no tiene permiso para hacer cambios.');
  // .single() sin filas: el registro ya no existe o las políticas no dejaron tocarlo
  if (error?.code === 'PGRST116')
    return new Error('No se pudo guardar: ya no existe o tu cuenta no tiene permiso. Recarga la página.');
  if (/Failed to fetch|NetworkError/i.test(msg))
    return new Error('No hay conexión. Revisa tu internet e intenta de nuevo.');
  if (/does not exist|schema cache/i.test(msg))
    return new Error('La base de datos no está lista: aplica las migraciones de supabase/migrations.');
  return new Error(msg);
}

function must<T>(res: { data: T | null; error: { message?: string; code?: string } | null }): T {
  if (res.error) throw explain(res.error);
  return res.data as T;
}

export function createSupabaseRepository(url: string, key: string): Repository {
  const sb: SupabaseClient = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: SESSION_STORAGE_KEY },
  });

  async function isAdmin(): Promise<boolean> {
    const { data, error } = await sb.rpc('soy_admin');
    if (error) throw explain(error);
    return data === true;
  }

  const repo: Repository = {
    mode: 'supabase',

    async storefront(): Promise<Storefront> {
      const data = must(await sb.rpc('storefront')) as {
        brand: unknown;
        site: unknown;
        categories: CategoryRow[];
        products: ProductRow[];
      };
      return {
        brand: mergeBrand(data.brand),
        site: mergeSite(data.site),
        categories: (data.categories ?? []).map(categoryFromRow),
        products: (data.products ?? []).map(productFromRow),
      };
    },

    async session() {
      const { data } = await sb.auth.getSession();
      const email = data.session?.user.email;
      if (!email) return null;
      try {
        return (await isAdmin()) ? { email } : null;
      } catch {
        return null;
      }
    },

    async signIn(email, password) {
      const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw explain(error);
      if (!(await isAdmin())) {
        await sb.auth.signOut();
        throw new Error('Esta cuenta no tiene acceso al panel.');
      }
      return { email: data.user?.email ?? email.trim() };
    },

    async signOut() {
      await sb.auth.signOut();
    },

    async changePassword(current, next) {
      const { data } = await sb.auth.getSession();
      const email = data.session?.user.email;
      if (!email) throw new Error('Tu sesión se cerró. Vuelve a entrar e intenta de nuevo.');
      // Confirmar la contraseña actual: si alguien encuentra el panel abierto, no puede cambiarla
      const check = await sb.auth.signInWithPassword({ email, password: current });
      if (check.error)
        throw /Invalid login credentials/i.test(check.error.message)
          ? new Error('La contraseña actual no es correcta.')
          : explain(check.error);
      const { error } = await sb.auth.updateUser({ password: next });
      if (error) throw explain(error);
    },

    async requestPasswordReset(email) {
      // El correo trae un enlace de un solo uso que vuelve a /login para escribir la nueva
      const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${location.origin}/login`,
      });
      if (error) throw explain(error);
    },

    async completePasswordReset(next) {
      // getSession espera a que supabase-js lea el enlace (#access_token…&type=recovery)
      const { data } = await sb.auth.getSession();
      const email = data.session?.user.email;
      if (!email) throw new Error('El enlace ya venció o ya se usó. Pide uno nuevo.');
      const { error } = await sb.auth.updateUser({ password: next });
      if (error) throw explain(error);
      if (!(await isAdmin())) {
        await sb.auth.signOut();
        throw new Error('Esta cuenta no tiene acceso al panel.');
      }
      return { email };
    },

    async products() {
      const rows = must(
        await sb.from('products').select('*').order('created_at', { ascending: false }),
      ) as ProductRow[];
      return rows.map(productFromRow);
    },

    async saveProduct(input) {
      const p = cleanProduct(input);
      const row = productToRow(p);
      const res = p.id
        ? await sb.from('products').update(row).eq('id', p.id).select('*').single()
        : await sb.from('products').insert(row).select('*').single();
      return productFromRow(must(res) as ProductRow);
    },

    async deleteProduct(id) {
      must(await sb.from('products').delete().eq('id', id));
    },

    async categories() {
      const rows = must(await sb.from('categories').select('*').order('sort')) as CategoryRow[];
      return rows.map(categoryFromRow);
    },

    async saveCategory(input: CategoryInput) {
      const c = cleanCategory(input);
      const existing = must(await sb.from('categories').select('id, slug')) as { id: string; slug: string }[];
      const taken = new Set(existing.filter((x) => x.id !== c.id).map((x) => x.slug));
      let slug = slugify(c.name);
      for (let i = 2; taken.has(slug); i++) slug = `${slugify(c.name)}-${i}`;
      const row = { name: c.name, slug, description: c.description, image: c.image, visible: c.visible };
      const res = c.id
        ? await sb.from('categories').update(row).eq('id', c.id).select('*').single()
        : await sb
            .from('categories')
            .insert({ ...row, sort: existing.length })
            .select('*')
            .single();
      return categoryFromRow(must(res) as CategoryRow);
    },

    async deleteCategory(id) {
      must(await sb.from('categories').delete().eq('id', id));
    },

    async reorderCategories(ids) {
      must(await sb.rpc('reorder_categories', { p_ids: ids }));
    },

    async settings() {
      const row = must(await sb.from('settings').select('brand, site').eq('id', 1).maybeSingle()) as {
        brand: unknown;
        site: unknown;
      } | null;
      return { brand: mergeBrand(row?.brand), site: mergeSite(row?.site) };
    },

    async saveBrand(b: Brand) {
      const brand: Brand = { logoUrl: b.logoUrl.trim(), contacts: cleanContacts(b.contacts) };
      // .select().single(): si las políticas bloquean la fila, falla en vez de «guardar» en silencio
      must(await sb.from('settings').update({ brand }).eq('id', 1).select('id').single());
      return brand;
    },

    async saveSite(s: Site) {
      const site = mergeSite(s);
      must(await sb.from('settings').update({ site }).eq('id', 1).select('id').single());
      return site;
    },

    async upload(file, { kind, folder, onProgress }) {
      validateFile(file, kind, false);
      onProgress?.(0.03);
      const body = kind === 'image' ? await compressImage(file) : file;
      // Si el navegador no pudo dejarla en WebP (Safari, HEIC), la convierte y achica Cloudinary
      const convert = kind === 'image' && body.type !== 'image/webp' && !/svg|gif/.test(body.type);
      const params = convert
        ? { folder, format: 'webp', transformation: `c_limit,w_${MAX_SIDE},h_${MAX_SIDE}` }
        : { folder };
      const signed = must(await sb.rpc('cloudinary_signature', { p_params: params })) as SignedUpload;
      return cloudinaryUpload(body, signed, kind, onProgress);
    },
  };
  // Cada cambio guardado avisa a la tienda abierta en este navegador (se actualiza sin recargar)
  return withStoreNotice(repo, [
    'saveProduct',
    'deleteProduct',
    'saveCategory',
    'deleteCategory',
    'reorderCategories',
    'saveBrand',
    'saveSite',
  ]);
}
