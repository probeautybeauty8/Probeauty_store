/** Modo demostración: fotos y videos guardados en el navegador con direcciones «idb:…». */
import { idbGet, idbSet } from '@/data/demo/idb';

const cache = new Map<string, string>();

/** Guarda el archivo en el navegador y devuelve «idb:<id>». */
export async function saveLocalMedia(file: Blob): Promise<string> {
  const id = crypto.randomUUID();
  await idbSet(`media:${id}`, file);
  cache.set(`idb:${id}`, URL.createObjectURL(file));
  return `idb:${id}`;
}

/** Convierte «idb:<id>» en una dirección que el navegador puede mostrar. Las demás pasan igual. */
export async function resolveMedia(src: string): Promise<string> {
  if (!src.startsWith('idb:')) return src;
  const hit = cache.get(src);
  if (hit) return hit;
  const blob = await idbGet<Blob>(`media:${src.slice(4)}`);
  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  cache.set(src, url);
  return url;
}

/** Versión inmediata (solo si ya se resolvió antes). */
export const resolvedNow = (src: string): string | null => (src.startsWith('idb:') ? (cache.get(src) ?? null) : src);
