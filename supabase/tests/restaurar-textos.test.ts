/**
 * Prueba de supabase/utilidades/restaurar-textos-de-fabrica.sql: sobre una tienda con textos, diseños y fotos
 * cambiados, la restauración deja lo de fábrica y conserva las fotos, los videos, el logo y los contactos.
 * También revisa que docs/TEXTOS-POR-DEFECTO.md diga todo lo que dice el código de fábrica.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_SITE, mergeSite } from '@/core/site';

const leer = (ruta: string) => readFileSync(fileURLToPath(new URL(ruta, import.meta.url)), 'utf8');
const SQL = leer('../utilidades/restaurar-textos-de-fabrica.sql');

const media = (url: string, type = 'image') => ({ type, url, poster: type === 'video' ? `${url}.jpg` : '' });

/** Una tienda que la dueña personalizó: textos, diseños, secciones apagadas, fotos y contactos. */
const PERSONALIZADA = {
  sections: {
    aviso: { enabled: false, messages: ['Envío gratis esta semana'] },
    categorias: { enabled: true, title: 'Mis *categorías*', subtitle: 'Mira todo' },
    inicio: {
      enabled: true,
      shelfTitle: 'Mis favoritos',
      slides: [
        {
          style: 'noir',
          title: 'Título propio',
          text: 'Texto propio',
          ctaLabel: 'Comprar',
          ctaTarget: 'tienda',
          media: media('https://c/uno.webp'),
        },
        {
          style: 'lila',
          title: 'Otro',
          text: 'Otro texto',
          ctaLabel: 'Ir',
          ctaTarget: 'tienda',
          media: media('https://c/dos.mp4', 'video'),
        },
        { style: 'romance', title: 'Tercero', text: 'x', ctaLabel: 'x', ctaTarget: 'tienda' },
        {
          style: 'lila',
          title: 'Cuarta',
          text: 'x',
          ctaLabel: 'x',
          ctaTarget: 'tienda',
          media: media('https://c/cuatro.webp'),
        },
      ],
    },
    video: {
      enabled: true,
      media: media('https://c/v16.mp4', 'video'),
      mobileMedia: media('https://c/v9.mp4', 'video'),
      alt: 'Mi video',
      sound: false,
    },
    conoceme: {
      enabled: true,
      title: 'Mi historia',
      text: 'Texto propio',
      name: 'Ana',
      media: media('https://c/ana.webp'),
    },
    banner: {
      enabled: false,
      image: 'https://c/banner.webp',
      mobileImage: 'https://c/banner-m.webp',
      alt: 'Mi banner',
      link: '#tienda',
    },
    preguntas: { enabled: true, title: 'Dudas', subtitle: 's', items: [{ q: 'Mi pregunta', a: 'Mi respuesta' }] },
    comoComprar: { enabled: true, title: 'Mis pasos', subtitle: 's', steps: [{ title: 'Uno', text: 'Solo uno' }] },
  },
};
const MARCA = { logoUrl: 'https://c/logo.webp', contacts: { whatsapp: '50236220244', instagram: 'pro.beautygt' } };

let db: PGlite;
const sitio = async () =>
  (await db.query<{ site: unknown }>('select site from public.settings where id = 1')).rows[0]!.site;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create table public.settings (
    id int primary key check (id = 1), brand jsonb not null default '{}', site jsonb not null default '{}');`);
  await db.query('insert into public.settings (id, brand, site) values (1, $1, $2)', [
    JSON.stringify(MARCA),
    JSON.stringify(PERSONALIZADA),
  ]);
  await db.exec(SQL);
});

afterAll(async () => {
  await db?.close();
});

describe('restaurar los textos de fábrica', () => {
  it('deja los textos, los diseños y las secciones como de fábrica', async () => {
    const s = mergeSite(await sitio()).sections;
    const f = DEFAULT_SITE.sections;
    expect(s.aviso).toEqual(f.aviso);
    expect(s.categorias).toEqual(f.categorias);
    expect(s.preguntas).toEqual(f.preguntas);
    expect(s.comoComprar).toEqual(f.comoComprar);
    expect(s.conoceme).toMatchObject({ title: f.conoceme.title, text: f.conoceme.text, name: '' });
    expect(s.video.sound).toBe(true);
    expect(s.banner.enabled).toBe(true);
    // Las tres carátulas de fábrica, con su diseño, su texto y su botón
    expect(s.inicio.shelfTitle).toBe(f.inicio.shelfTitle);
    expect(s.inicio.slides).toHaveLength(3);
    s.inicio.slides.forEach((sl, i) => {
      const o = f.inicio.slides[i]!;
      expect([sl.style, sl.title, sl.text, sl.ctaLabel, sl.ctaTarget]).toEqual([
        o.style,
        o.title,
        o.text,
        o.ctaLabel,
        o.ctaTarget,
      ]);
    });
  });

  it('conserva las fotos y los videos, y el banner con su descripción y enlace', async () => {
    const s = mergeSite(await sitio()).sections;
    expect(s.video.media).toEqual(media('https://c/v16.mp4', 'video'));
    expect(s.video.mobileMedia).toEqual(media('https://c/v9.mp4', 'video'));
    expect(s.video.alt).toBe('Mi video');
    expect(s.conoceme.media).toEqual(media('https://c/ana.webp'));
    expect(s.banner).toMatchObject({
      image: 'https://c/banner.webp',
      mobileImage: 'https://c/banner-m.webp',
      alt: 'Mi banner',
      link: '#tienda',
    });
    // La foto de cada carátula se queda con su posición; la cuarta carátula ya no existe
    expect(s.inicio.slides[0]!.media).toEqual(media('https://c/uno.webp'));
    expect(s.inicio.slides[1]!.media).toEqual(media('https://c/dos.mp4', 'video'));
    expect(s.inicio.slides[2]!.media.type).toBe('none');
    expect(JSON.stringify(await sitio())).not.toContain('cuatro.webp');
  });

  it('no toca el logo ni los contactos', async () => {
    const { rows } = await db.query<{ brand: unknown }>('select brand from public.settings where id = 1');
    expect(rows[0]!.brand).toEqual(MARCA);
  });

  it('se puede correr otra vez con el mismo resultado', async () => {
    const antes = await sitio();
    await db.exec(SQL);
    expect(await sitio()).toEqual(antes);
  });

  it('con la tienda vacía también funciona (todo de fábrica)', async () => {
    await db.exec(`update public.settings set site = '{}'`);
    await db.exec(SQL);
    expect(mergeSite(await sitio())).toEqual(DEFAULT_SITE);
  });
});

describe('docs/TEXTOS-POR-DEFECTO.md', () => {
  const doc = leer('../../docs/TEXTOS-POR-DEFECTO.md');
  const textos: string[] = [];
  (function recorrer(v: unknown) {
    if (typeof v === 'string') {
      // Solo lo que lee una persona: se saltan los identificadores técnicos (none, noir, tienda…) y los enlaces
      if (/[a-záéíóúñ]{3,}/i.test(v) && !/^[a-z]+$/.test(v) && !/^https?:/.test(v)) textos.push(v);
    } else if (Array.isArray(v)) v.forEach(recorrer);
    else if (v && typeof v === 'object') Object.values(v).forEach(recorrer);
  })(DEFAULT_SITE);

  it('dice todos los textos de fábrica del código', () => {
    const faltan = textos.filter((t) => !doc.replaceAll('> ', '').includes(t.split('\n\n')[0]!));
    expect(faltan).toEqual([]);
  });
});
