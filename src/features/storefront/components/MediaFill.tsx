/** Foto o video de fondo de una sección. */
import type { Media } from '@/core/types';
import { MediaImg, MediaVideo } from '@/shared/ui/Media';

export function MediaFill({ media, className, alt = '' }: { media: Media; className: string; alt?: string }) {
  if (!media.url || media.type === 'none') return null;
  return media.type === 'video' ? (
    <MediaVideo src={media.url} poster={media.poster} className={className} />
  ) : (
    <MediaImg src={media.url} alt={alt} className={className} width={2000} eager />
  );
}
