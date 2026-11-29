/**
 * Fotos y videos con carga suave. Resuelven las direcciones del modo demostración («idb:…»),
 * piden a Cloudinary el tamaño justo y aparecen con un fundido al terminar de cargar.
 */
import { useEffect, useState } from 'react';
import { cdn } from '@/data/media/cloudinary';
import { resolvedNow, resolveMedia } from '@/data/media/local-media';

/** Dirección lista para el navegador (null mientras se resuelve). */
export function useMediaSrc(src: string): string | null {
  const [url, setUrl] = useState<string | null>(() => (src ? resolvedNow(src) : ''));
  useEffect(() => {
    let alive = true;
    if (!src) {
      setUrl('');
      return;
    }
    const now = resolvedNow(src);
    if (now !== null) {
      setUrl(now);
      return;
    }
    setUrl(null);
    resolveMedia(src).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [src]);
  return url;
}

interface ImgProps {
  src: string;
  alt: string;
  className?: string;
  /** Ancho que se pide a Cloudinary. */
  width?: number;
  eager?: boolean;
}

export function MediaImg({ src, alt, className, width, eager }: ImgProps) {
  const url = useMediaSrc(src);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(false), [url]);
  if (!url) return <span className={`${className ?? ''} skeleton`} aria-hidden="true" />;
  return (
    <img
      src={cdn(url, width)}
      alt={alt}
      className={`${className ?? ''} fade-img${loaded ? ' is-loaded' : ''}`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
      }}
    />
  );
}

interface VideoProps {
  src: string;
  poster?: string;
  className?: string;
}

/** Video de fondo: silencioso, en bucle y sin controles. Con «reducir movimiento» queda la imagen fija. */
export function MediaVideo({ src, poster = '', className }: VideoProps) {
  const url = useMediaSrc(src);
  const posterUrl = useMediaSrc(poster);
  const [still, setStill] = useState(false);
  useEffect(() => setStill(matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  if (!url) return <span className={`${className ?? ''} skeleton`} aria-hidden="true" />;
  return (
    <video
      key={url}
      className={className}
      src={cdn(url)}
      poster={posterUrl ? cdn(posterUrl, 1600) : undefined}
      autoPlay={!still}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
}
