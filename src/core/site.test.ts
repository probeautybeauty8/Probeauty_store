import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE, DEFAULT_SLIDES, MAX_SLIDES, SECTION_META, mergeBrand, mergeSite } from './site';

describe('configuración de la página', () => {
  it('lo guardado gana y lo que falta toma el texto de fábrica', () => {
    const site = mergeSite({ sections: { categorias: { title: 'Hola' }, aviso: { enabled: false } } });
    expect(site.sections.categorias.title).toBe('Hola');
    expect(site.sections.categorias.subtitle).toBe(DEFAULT_SITE.sections.categorias.subtitle);
    expect(site.sections.aviso.enabled).toBe(false);
    expect(site.sections.preguntas.items.length).toBeGreaterThan(0);
    expect(site.sections.banner).toEqual(DEFAULT_SITE.sections.banner);
  });

  it('ignora valores de tipo equivocado', () => {
    expect(mergeSite({ sections: { categorias: { title: 42 } } }).sections.categorias.title).toBe(
      DEFAULT_SITE.sections.categorias.title,
    );
  });

  it('la portada de fábrica trae tres carátulas, una de cada diseño', () => {
    expect(mergeSite(null).sections.inicio.slides.map((s) => s.style)).toEqual(['lila', 'noir', 'romance']);
  });

  it('la portada antigua (un solo título) pasa a ser la primera carátula', () => {
    const site = mergeSite({
      sections: {
        inicio: {
          title: 'Mi *portada*',
          subtitle: 'Mi texto',
          ctaLabel: 'Comprar',
          media: { type: 'image', url: 'https://res.cloudinary.com/x/foto.webp', poster: '' },
        },
      },
    });
    const [first, ...rest] = site.sections.inicio.slides;
    expect(first).toMatchObject({ style: 'lila', title: 'Mi *portada*', text: 'Mi texto', ctaLabel: 'Comprar' });
    expect(first?.media.url).toContain('foto.webp');
    expect(rest).toEqual(DEFAULT_SLIDES.slice(1));
    expect(Object.keys(site.sections.inicio).sort()).toEqual(['enabled', 'shelfTitle', 'slides']);
  });

  it('cada carátula se completa y se valida', () => {
    const many = Array.from({ length: 8 }, () => ({ style: 'neón', ctaTarget: 'otro', title: 'X' }));
    const slides = mergeSite({ sections: { inicio: { slides: many } } }).sections.inicio.slides;
    expect(slides).toHaveLength(MAX_SLIDES);
    expect(slides[0]).toMatchObject({ style: 'lila', ctaTarget: 'tienda', title: 'X' });
    expect(slides[0]?.media).toEqual({ type: 'none', url: '', poster: '' });
  });

  it('sin carátulas vuelven las de fábrica', () => {
    expect(mergeSite({ sections: { inicio: { slides: [] } } }).sections.inicio.slides).toEqual(DEFAULT_SLIDES);
  });

  it('el enlace del banner solo acepta direcciones seguras', () => {
    const link = (l: string) => mergeSite({ sections: { banner: { link: l } } }).sections.banner.link;
    expect(link('javascript:alert(1)')).toBe('');
    expect(link('https://instagram.com/probeauty')).toBe('https://instagram.com/probeauty');
    expect(link('#tienda')).toBe('#tienda');
  });

  it('marca vacía o dañada → valores de fábrica', () => {
    expect(mergeBrand(null).logoUrl).toBe('');
    expect(mergeBrand({ contacts: { whatsapp: '5555' } }).contacts.whatsapp).toBe('5555');
  });

  it('cada sección tiene su ficha y solo portada, «Video o foto» y «Conóceme» admiten video', () => {
    expect(SECTION_META.map((m) => m.id).sort()).toEqual(Object.keys(DEFAULT_SITE.sections).sort());
    expect(SECTION_META.filter((m) => m.video).map((m) => m.id)).toEqual(['inicio', 'video', 'conoceme']);
  });

  it('«Video o foto» llega con su versión de celular y el sonido encendido aunque la base no los tenga', () => {
    const video = { type: 'video', url: 'https://res.cloudinary.com/x/promo.mp4', poster: '' };
    const s = mergeSite({ sections: { video: { media: video } } }).sections.video;
    expect(s.media).toEqual(video);
    expect(s.mobileMedia).toEqual({ type: 'none', url: '', poster: '' });
    expect(s.sound).toBe(true);
    expect(s.enabled).toBe(true);
  });
});
