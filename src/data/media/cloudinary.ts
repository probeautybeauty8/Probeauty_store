/** Cloudinary: subida firmada (la firma la hace Supabase; el API Secret nunca llega a la página) y tamaños automáticos. */
import type { MediaKind } from '@/data/repository';

export interface SignedUpload {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  params: Record<string, string>;
}

/** Subida firmada a Cloudinary con progreso. `signed` viene de la función cloudinary_signature de Supabase. */
export function cloudinaryUpload(
  file: Blob,
  signed: SignedUpload,
  kind: MediaKind,
  onProgress?: (p: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('api_key', signed.apiKey);
    fd.append('signature', signed.signature);
    for (const [k, v] of Object.entries(signed.params || {})) fd.append(k, String(v));
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/${kind}/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.min(0.98, e.loaded / e.total));
    };
    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText) as { secure_url?: string; error?: { message?: string } };
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          onProgress?.(1);
          resolve(res.secure_url);
        } else reject(new Error(res.error?.message || 'Cloudinary no aceptó el archivo.'));
      } catch {
        reject(new Error('Respuesta inesperada de Cloudinary.'));
      }
    };
    xhr.onerror = () => reject(new Error('No hay conexión con Cloudinary. Revisa tu internet.'));
    xhr.send(fd);
  });
}

/** Dirección de Cloudinary con tamaño y formato automáticos (las demás pasan igual). */
export function cdn(src: string, width?: number): string {
  if (!src || !src.includes('res.cloudinary.com') || !src.includes('/upload/')) return src;
  const t = ['f_auto', 'q_auto', width ? `w_${width}` : '', 'c_limit'].filter(Boolean).join(',');
  return src.replace('/upload/', `/upload/${t}/`);
}
