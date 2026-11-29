/** Foto o video de fondo de una carátula. El video solo corre mientras su carátula está a la vista. */
import { useEffect, useRef } from 'react';
import type { Media } from '@/core/types';
import { cdn } from '@/data/media/cloudinary';
import { MediaImg, useMediaSrc } from '@/shared/ui/Media';

export function SlideMedia({ media, active, eager }: { media: Media; active: boolean; eager: boolean }) {
  if (media.type === 'video') return <SlideVideo src={media.url} poster={media.poster} active={active} />;
  return <MediaImg src={media.url} alt="" className="slide__media" width={2000} eager={eager} />;
}

function SlideVideo({ src, poster, active }: { src: string; poster: string; active: boolean }) {
  const url = useMediaSrc(src);
  const posterUrl = useMediaSrc(poster);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // Con «reducir movimiento» queda la primera imagen del video, quieta
    if (active && !matchMedia('(prefers-reduced-motion: reduce)').matches) void video.play().catch(() => {});
    else video.pause();
  }, [active, url]);

  if (!url) return <span className="slide__media skeleton" aria-hidden="true" />;
  return (
    <video
      ref={ref}
      className="slide__media"
      src={cdn(url)}
      poster={posterUrl ? cdn(posterUrl, 1600) : undefined}
      muted
      loop
      playsInline
      preload={active ? 'auto' : 'metadata'}
      aria-hidden="true"
    />
  );
}
