/**
 * Elige el motor de datos: Supabase si están PUBLIC_SUPABASE_URL y PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 * si no, el modo demostración (todo en el navegador). Supabase se carga solo cuando se usa.
 */
import type { Repository } from '@/data/repository';
export type { Repository, MediaKind, UploadOptions } from '@/data/repository';

const url = (import.meta.env.PUBLIC_SUPABASE_URL ?? '').trim();
const key = (import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim();

/** ¿Hay Supabase configurado? */
export const isConnected = Boolean(url && key);

let instance: Promise<Repository> | null = null;

export function getRepository(): Promise<Repository> {
  instance ??= isConnected
    ? import('./supabase/supabase-repository').then((m) => m.createSupabaseRepository(url, key))
    : import('./demo/demo-repository').then((m) => m.createDemoRepository());
  return instance;
}
