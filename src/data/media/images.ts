/** Fotos: compresión en el navegador (WebP, lado mayor limitado) y validación de archivos. */
import type { MediaKind } from '@/data/repository';

/** Lado mayor máximo de las fotos que se guardan. */
export const MAX_SIDE = 1800;

let webpOk: boolean | null = null;

function canEncodeWebp(): boolean {
  if (webpOk !== null) return webpOk;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 2;
    webpOk = c.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    webpOk = false;
  }
  return webpOk;
}

/** Reduce una foto (lado mayor ≤ maxSide) y la convierte a WebP (o JPEG si el navegador no puede). */
export async function compressImage(file: File, { maxSide = MAX_SIDE, quality = 0.86 } = {}): Promise<File> {
  if (!file.type.startsWith('image/') || /svg|gif/.test(file.type)) return file;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 700e3 && /webp|jpeg/.test(file.type)) return file;
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  const webp = canEncodeWebp();
  if (!webp) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();
  const type = webp ? 'image/webp' : 'image/jpeg';
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + (webp ? '.webp' : '.jpg'), { type });
}

export function validateFile(file: File | null | undefined, kind: MediaKind, demo: boolean): asserts file is File {
  if (!file) throw new Error('Elige un archivo.');
  const okType = kind === 'video' ? file.type.startsWith('video/') : file.type.startsWith('image/');
  if (!okType)
    throw new Error(kind === 'video' ? 'Elige un video (MP4 o WebM).' : 'Elige una imagen (JPG, PNG o WebP).');
  const limit = kind === 'video' ? (demo ? 40 : 100) : 25;
  if (file.size > limit * 1024 * 1024) throw new Error(`El archivo pesa más de ${limit} MB.`);
}
