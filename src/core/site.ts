/**
 * Contenido de fábrica de la página (secciones, contactos vacíos) y la mezcla con lo guardado.
 * Lo que la dueña guarda se mezcla encima (mergeSite / mergeBrand), así una sección nueva en el código
 * aparece con su texto de fábrica aunque la base de datos todavía no la tenga.
 * En los textos se pueden usar {whatsapp}, {telefono}, {correo}, {instagram}, {facebook} y {tiktok}.
 */
import { safeHref } from '@/core/format';
import type {
  Brand,
  Contacts,
  Media,
  SectionId,
  Site,
  SiteSections,
  Slide,
  SlideStyle,
  SlideTarget,
} from '@/core/types';

export const EMPTY_CONTACTS: Contacts = {
  whatsapp: '',
  phone: '',
  email: '',
  instagram: '',
  facebook: '',
  tiktok: '',
  address: '',
  hours: '',
};

export const DEFAULT_BRAND: Brand = { logoUrl: '', contacts: EMPTY_CONTACTS };

const noMedia: Media = { type: 'none', url: '', poster: '' };

/** Máximo de carátulas en la portada. */
export const MAX_SLIDES = 5;

export const SLIDE_STYLES: { id: SlideStyle; label: string; hint: string }[] = [
  { id: 'lila', label: 'Lila editorial', hint: 'Títulos Gloock, fondo lila y la vitrina de favoritos.' },
  { id: 'noir', label: 'Negro elegante', hint: 'Fondo negro, letra Bodoni en cursiva y brillos lila.' },
  { id: 'romance', label: 'Romance', hint: 'Claro y aireado, con la palabra resaltada en caligrafía.' },
];

export const SLIDE_TARGETS: { id: SlideTarget; label: string }[] = [
  { id: 'tienda', label: 'La tienda' },
  { id: 'novedades', label: 'Recién llegados' },
  { id: 'categorias', label: 'Categorías' },
  { id: 'favoritos', label: 'Favoritos' },
  { id: 'whatsapp', label: 'Escribirte por WhatsApp' },
];

/** Las tres carátulas de fábrica (una de cada diseño). */
export const DEFAULT_SLIDES: Slide[] = [
  {
    style: 'lila',
    title: 'Maquillaje que *resalta* lo que ya eres',
    text: 'Labiales, sombras y cuidado de la piel elegidos uno por uno. Arma tu bolsa aquí y envíame tu pedido por WhatsApp: te respondo personalmente.',
    ctaLabel: 'Ver la tienda',
    ctaTarget: 'tienda',
    media: noMedia,
  },
  {
    style: 'noir',
    title: 'Labios que *dejan huella*',
    text: 'Labiales, glosses y tonos para cada ocasión. Encuentra el tuyo y agrégalo a tu bolsa.',
    ctaLabel: 'Ver novedades',
    ctaTarget: 'novedades',
    media: noMedia,
  },
  {
    style: 'romance',
    title: 'Tu *belleza*, a tu manera',
    text: '¿No sabes qué tono elegir? Escríbeme y te ayudo a armar tu pedido, sin prisas.',
    ctaLabel: 'Escríbeme',
    ctaTarget: 'whatsapp',
    media: noMedia,
  },
];

/** Carátula nueva (la que se agrega desde el panel). */
export const BLANK_SLIDE: Slide = {
  style: 'lila',
  title: '',
  text: '',
  ctaLabel: 'Ver la tienda',
  ctaTarget: 'tienda',
  media: noMedia,
};

export const DEFAULT_SECTIONS: SiteSections = {
  aviso: {
    enabled: true,
    messages: [
      'Arma tu bolsa y envía tu pedido por WhatsApp',
      'Te ayudo a elegir tu tono ideal',
      'Labios, ojos, rostro y cuidado de la piel',
      'Novedades seleccionadas una por una',
    ],
  },
  inicio: {
    enabled: true,
    slides: DEFAULT_SLIDES,
    shelfTitle: 'Favoritos de la semana',
  },
  categorias: {
    enabled: true,
    title: 'Encuentra lo que *buscas*',
    subtitle: 'Toca una categoría y te muestro solo esos productos.',
  },
  novedades: {
    enabled: true,
    title: 'Recién *llegados*',
    subtitle: 'Lo último que entró a la tienda.',
  },
  tienda: {
    enabled: true,
    title: 'La *tienda*',
    subtitle: 'Filtra por categoría, elige tu tono y agrega a tu bolsa.',
  },
  favoritos: {
    enabled: true,
    title: 'Los favoritos de *mis clientas*',
    subtitle: 'Los que más se repiten en los pedidos.',
  },
  video: {
    enabled: true,
    media: noMedia,
    mobileMedia: noMedia,
    alt: '',
    sound: true,
  },
  conoceme: {
    enabled: true,
    title: 'Detrás de *Pro Beauty*',
    text: 'Pro Beauty nació de algo muy sencillo: me encanta el maquillaje y me encanta ver a otras mujeres sentirse seguras y bonitas.\n\nCada producto de la tienda lo elijo pensando en ti: en tu tono, en tu piel y en cómo lo vas a usar. Si no sabes cuál te queda mejor, escríbeme y lo vemos juntas.',
    name: '',
    media: noMedia,
  },
  comoComprar: {
    enabled: true,
    title: 'Comprar es *así de fácil*',
    subtitle: 'Sin registrarte y sin pagar en línea: terminamos tu pedido conversando.',
    steps: [
      {
        title: 'Elige tus favoritos',
        text: 'Agrega a tu bolsa los productos que te gustan, con su tono y la cantidad.',
      },
      { title: 'Revisa tu bolsa', text: 'Escribe tu nombre y, si quieres, una nota: regalo, tono, día de entrega.' },
      {
        title: 'Envía tu pedido por WhatsApp',
        text: 'Se abre el chat con tu pedido ya escrito. Te confirmo disponibilidad y entrega.',
      },
    ],
  },
  banner: {
    enabled: true,
    image: '',
    mobileImage: '',
    alt: '',
    link: '',
  },
  preguntas: {
    enabled: true,
    title: 'Preguntas *frecuentes*',
    subtitle: '¿Tienes otra duda? Escríbeme al {whatsapp}.',
    items: [
      {
        q: '¿Cómo hago mi pedido?',
        a: 'Agrega tus productos a la bolsa, revisa tonos y cantidades y toca «Enviar pedido por WhatsApp». Se abre el chat con tu pedido escrito; solo envíalo y te respondo.',
      },
      {
        q: '¿Cómo pago?',
        a: 'Al confirmar tu pedido por WhatsApp te comparto las formas de pago disponibles.',
      },
      {
        q: '¿Cómo recibo mi compra?',
        a: 'Coordinamos la entrega por WhatsApp según tu ubicación. Te confirmo el costo y el tiempo antes de que pagues.',
      },
      {
        q: '¿Me ayudas a elegir mi tono?',
        a: '¡Claro! Escríbeme al {whatsapp} y cuéntame tu tono de piel y cómo te gusta maquillarte.',
      },
    ],
  },
  contacto: {
    enabled: true,
    title: '¿Dudas con tu tono? *Escríbeme*',
    text: 'Te respondo personalmente y te ayudo a armar tu pedido.',
  },
};

export const DEFAULT_SITE: Site = { sections: DEFAULT_SECTIONS };

/** Datos de cada sección para el panel (Sitio web). */
export interface SectionMeta {
  id: SectionId;
  label: string;
  hint: string;
  /** La sección admite un video (portada y «Conóceme»). */
  video: boolean;
}

export const SECTION_META: SectionMeta[] = [
  { id: 'aviso', label: 'Cinta de avisos', hint: 'Avisos cortos arriba del menú, uno a la vez.', video: false },
  {
    id: 'inicio',
    label: 'Portada',
    hint: 'Las carátulas que pasan solas: diseño, textos, botón y foto o video de cada una.',
    video: true,
  },
  {
    id: 'categorias',
    label: 'Categorías',
    hint: 'La cartelera de categorías (se editan en Categorías).',
    video: false,
  },
  {
    id: 'novedades',
    label: 'Recién llegados',
    hint: 'Los productos marcados como «Nuevo» (en Productos).',
    video: false,
  },
  { id: 'tienda', label: 'La tienda', hint: 'Todos los productos publicados, con filtros y buscador.', video: false },
  { id: 'favoritos', label: 'Favoritos', hint: 'Los productos marcados como «Favorito» (en Productos).', video: false },
  {
    id: 'video',
    label: 'Video o foto',
    hint: 'Tu video o tu foto de lado a lado, sin textos. El video suena al pasar por ahí.',
    video: true,
  },
  {
    id: 'conoceme',
    label: 'Conóceme',
    hint: 'Tu historia y una foto o video tuyo, grande, de borde a borde.',
    video: true,
  },
  {
    id: 'comoComprar',
    label: 'Cómo comprar',
    hint: 'Los pasos y la conversación de ejemplo en WhatsApp.',
    video: false,
  },
  { id: 'banner', label: 'Banner', hint: 'Una imagen tuya de lado a lado, debajo de «Cómo comprar».', video: false },
  { id: 'preguntas', label: 'Preguntas frecuentes', hint: 'Las dudas más comunes y sus respuestas.', video: false },
  { id: 'contacto', label: 'Contacto', hint: 'La invitación final a escribirte, con tus redes.', video: false },
];

type Plain = Record<string, unknown>;

const isPlain = (v: unknown): v is Plain => !!v && typeof v === 'object' && !Array.isArray(v);

/** Mezcla profunda: lo guardado gana; los arreglos se reemplazan completos. */
export function deepMerge<T>(base: T, over: unknown): T {
  if (!isPlain(base) || !isPlain(over)) return (over === undefined || over === null ? base : (over as T)) ?? base;
  const out: Plain = { ...base };
  for (const [k, v] of Object.entries(over)) {
    if (v === undefined) continue;
    const b = (base as Plain)[k];
    if (isPlain(b) && isPlain(v)) out[k] = deepMerge(b, v);
    else if (b !== undefined && typeof b !== typeof v)
      continue; // tipo distinto: se ignora lo guardado
    else out[k] = v;
  }
  return out as T;
}

const isStyle = (v: unknown): v is SlideStyle => SLIDE_STYLES.some((s) => s.id === v);
const isTarget = (v: unknown): v is SlideTarget => SLIDE_TARGETS.some((t) => t.id === v);

/** Una carátula guardada, completada con su respaldo y con diseño y destino válidos. */
function cleanSlide(raw: unknown, fallback: Slide): Slide {
  const s = deepMerge(fallback, raw);
  return {
    style: isStyle(s.style) ? s.style : fallback.style,
    title: s.title,
    text: s.text,
    ctaLabel: s.ctaLabel,
    ctaTarget: isTarget(s.ctaTarget) ? s.ctaTarget : fallback.ctaTarget,
    media: deepMerge(noMedia, s.media),
  };
}

/**
 * Versión anterior de la portada: un solo título, texto, botón y fondo, sin carátulas.
 * Lo guardado pasa a ser la primera carátula y se suman las otras dos de fábrica.
 */
function upgradeLegacy(stored: unknown): unknown {
  if (!isPlain(stored) || !isPlain(stored.sections) || !isPlain(stored.sections.inicio)) return stored;
  const ini = stored.sections.inicio;
  if (Array.isArray(ini.slides) || !['title', 'subtitle', 'ctaLabel', 'media'].some((k) => k in ini)) return stored;
  const first: Plain = { style: 'lila', ctaTarget: 'tienda' };
  if (typeof ini.title === 'string') first.title = ini.title;
  if (typeof ini.subtitle === 'string') first.text = ini.subtitle;
  if (typeof ini.ctaLabel === 'string') first.ctaLabel = ini.ctaLabel;
  if (isPlain(ini.media)) first.media = ini.media;
  return {
    ...stored,
    sections: { ...stored.sections, inicio: { ...ini, slides: [first, ...DEFAULT_SLIDES.slice(1)] } },
  };
}

/** Lo guardado encima de lo de fábrica, con la portada y el banner validados. */
export function mergeSite(stored: unknown): Site {
  const site = deepMerge(DEFAULT_SITE, upgradeLegacy(stored));
  const ini = site.sections.inicio;
  const raw: unknown[] = Array.isArray(ini.slides) ? ini.slides : [];
  const slides = raw.slice(0, MAX_SLIDES).map((s, i) => cleanSlide(s, DEFAULT_SLIDES[i] ?? BLANK_SLIDE));
  const b = site.sections.banner;
  return {
    sections: {
      ...site.sections,
      inicio: { enabled: ini.enabled, shelfTitle: ini.shelfTitle, slides: slides.length ? slides : DEFAULT_SLIDES },
      banner: {
        enabled: b.enabled,
        image: b.image.trim(),
        mobileImage: b.mobileImage.trim(),
        alt: b.alt.trim(),
        link: safeHref(b.link),
      },
    },
  };
}

export const mergeBrand = (stored: unknown): Brand => deepMerge(DEFAULT_BRAND, stored);
