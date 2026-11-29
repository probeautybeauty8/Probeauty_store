/** Ícono, resumen y foto de cada sección para la lista del módulo Sitio web. */
import { type ComponentType } from 'react';
import {
  GalleryHorizontal,
  Heart,
  ListOrdered,
  Megaphone,
  MessageCircleQuestionMark,
  Phone,
  Sparkles,
  Store,
  Tags,
  UserRound,
  Clapperboard,
} from 'lucide-react';
import { plainText, plural } from '@/core/format';
import type { Media, SectionId, SiteSections } from '@/core/types';

export const ICONS: Record<SectionId, ComponentType<{ 'aria-hidden'?: boolean }>> = {
  aviso: Megaphone,
  inicio: Sparkles,
  categorias: Tags,
  novedades: Sparkles,
  tienda: Store,
  favoritos: Heart,
  video: Clapperboard,
  conoceme: UserRound,
  comoComprar: ListOrdered,
  banner: GalleryHorizontal,
  preguntas: MessageCircleQuestionMark,
  contacto: Phone,
};

export function summary(id: SectionId, s: SiteSections): string {
  switch (id) {
    case 'aviso':
      return plural(s.aviso.messages.filter(Boolean).length, 'aviso', 'avisos');
    case 'inicio':
      return plural(s.inicio.slides.length, 'carátula', 'carátulas');
    case 'banner':
      return s.banner.image ? 'Con tu imagen' : 'Banner de Pro Beauty';
    case 'video': {
      const m = s.video.media.url ? s.video.media : s.video.mobileMedia;
      if (!m.url || m.type === 'none') return 'Sube tu video o tu foto';
      const phone = !!s.video.mobileMedia.url && s.video.mobileMedia.type !== 'none';
      return `${m.type === 'video' ? 'Con video' : 'Con foto'}${phone ? ' · versión para celular' : ''}`;
    }
    case 'conoceme':
      return s.conoceme.media.type === 'video' && s.conoceme.media.url
        ? 'Con video'
        : s.conoceme.media.url
          ? 'Con foto'
          : 'Sin foto';
    case 'comoComprar':
      return plural(s.comoComprar.steps.length, 'paso', 'pasos');
    case 'preguntas':
      return plural(s.preguntas.items.filter((q) => q.q.trim()).length, 'pregunta', 'preguntas');
    default:
      return plainText(s[id].title);
  }
}

/** Miniatura de la sección en la lista: el primer fondo de la portada, la foto de «Conóceme» o el banner. */
export function mediaOf(id: SectionId, s: SiteSections): Media | null {
  if (id === 'inicio') return s.inicio.slides.find((sl) => sl.media.type !== 'none' && sl.media.url)?.media ?? null;
  if (id === 'conoceme') return s.conoceme.media;
  if (id === 'video') return s.video.media.url ? s.video.media : s.video.mobileMedia.url ? s.video.mobileMedia : null;
  if (id === 'banner') return s.banner.image ? { type: 'image', url: s.banner.image, poster: '' } : null;
  return null;
}
