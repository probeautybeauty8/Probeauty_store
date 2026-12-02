/** Tipos compartidos por la tienda, el inicio de sesión y el panel. */
/** Un tono o color del producto (labial, sombra, esmalte…). */
export interface Shade {
  name: string;
  /** Color en formato #RRGGBB. */
  hex: string;
}

export interface Product {
  id: string;
  /** Único dato obligatorio. */
  name: string;
  brand: string;
  categoryId: string | null;
  description: string;
  /** Precio en quetzales; null = «precio por confirmar». */
  price: number | null;
  /** Precio anterior (si es mayor que el precio, se muestra como oferta). */
  compareAtPrice: number | null;
  shades: Shade[];
  /** Contenido: «30 ml», «3.5 g»… */
  size: string;
  /** Acabado: mate, satinado, glow… */
  finish: string;
  skinType: string;
  benefits: string;
  howToUse: string;
  /** Se lleva la cuenta de las piezas: con 0 está agotado y la bolsa no deja pedir más de las que hay. */
  trackStock: boolean;
  /** Además, la tienda dice cuántas quedan («12 disponibles», «¡Quedan 3!»). Solo cuenta si trackStock. */
  showQuantity: boolean;
  /** Piezas disponibles (solo cuenta si trackStock). */
  stock: number | null;
  /** Hasta 30 fotos (MAX_IMAGES); la primera es la portada. */
  images: string[];
  isNew: boolean;
  isFeatured: boolean;
  published: boolean;
  sort: number;
  createdAt: string;
  updatedAt: string;
}

/** Lo que el panel envía al guardar (sin campos que pone el sistema). */
export type ProductInput = Omit<Product, 'id' | 'sort' | 'createdAt' | 'updatedAt'> & { id?: string; sort?: number };

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Foto de portada (opcional). */
  image: string;
  visible: boolean;
  sort: number;
}

export type CategoryInput = Omit<Category, 'id' | 'slug' | 'sort'> & { id?: string; sort?: number };

/** Contactos que se muestran en toda la página (Configuración). */
export interface Contacts {
  /** Número de WhatsApp para pedidos, con código de país (solo dígitos o con +). */
  whatsapp: string;
  /** Teléfono para llamadas (si está vacío se usa el de WhatsApp). */
  phone: string;
  email: string;
  /** Usuario o enlace. */
  instagram: string;
  facebook: string;
  tiktok: string;
  address: string;
  hours: string;
}

export interface Brand {
  /** Logo subido por la dueña. Vacío = logo animado de Pro Beauty. */
  logoUrl: string;
  contacts: Contacts;
}

export type MediaType = 'none' | 'image' | 'video';

export interface Media {
  type: MediaType;
  url: string;
  /** Imagen que se ve mientras carga el video. */
  poster: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface Question {
  q: string;
  a: string;
}

/**
 * Diseño de una carátula de la portada, cada uno con su tipografía:
 *  - lila: editorial (Gloock) con la vitrina de favoritos.
 *  - noir: negro elegante (Bodoni Moda en cursiva).
 *  - romance: claro y aireado (Italiana con la palabra resaltada en caligrafía Pinyon Script).
 */
export type SlideStyle = 'lila' | 'noir' | 'romance';

/** A dónde lleva el botón de una carátula. */
export type SlideTarget = 'tienda' | 'novedades' | 'categorias' | 'favoritos' | 'whatsapp';

/** Una carátula de la portada (pasan solas, una tras otra). */
export interface Slide {
  style: SlideStyle;
  /** Con *asteriscos* para la palabra resaltada. */
  title: string;
  text: string;
  ctaLabel: string;
  ctaTarget: SlideTarget;
  /** Foto o video de fondo (opcional): sin foto, cada diseño trae su propio fondo. */
  media: Media;
}

/** Contenido y visibilidad de cada sección de la página (Sitio web). */
export interface SiteSections {
  aviso: { enabled: boolean; messages: string[] };
  inicio: { enabled: boolean; slides: Slide[]; shelfTitle: string };
  categorias: { enabled: boolean; title: string; subtitle: string };
  novedades: { enabled: boolean; title: string; subtitle: string };
  tienda: { enabled: boolean; title: string; subtitle: string };
  favoritos: { enabled: boolean; title: string; subtitle: string };
  /** Pantalla completa con un video o una foto, sin textos (entre «Favoritos» y «Conóceme»). */
  video: {
    enabled: boolean;
    /** Para computadora (horizontal 16:9 se ve mejor). */
    media: Media;
    /** Para celular (vertical 9:16, opcional; si falta se usa la de computadora). */
    mobileMedia: Media;
    /** Descripción para lectores de pantalla. */
    alt: string;
    /** El video suena al pasar por la sección (en cuanto el navegador lo permite). */
    sound: boolean;
  };
  conoceme: { enabled: boolean; title: string; text: string; name: string; media: Media };
  comoComprar: { enabled: boolean; title: string; subtitle: string; steps: Step[] };
  /** Imagen de la dueña de lado a lado (debajo de «Cómo comprar»). */
  banner: {
    enabled: boolean;
    /** Imagen principal ('' = el banner de fábrica). */
    image: string;
    /** Imagen para celular (opcional; si falta se usa la principal). */
    mobileImage: string;
    /** Descripción de la imagen para lectores de pantalla. */
    alt: string;
    /** Enlace al tocarla (opcional): https://…, /…, #seccion. */
    link: string;
  };
  preguntas: { enabled: boolean; title: string; subtitle: string; items: Question[] };
  contacto: { enabled: boolean; title: string; text: string };
}

export type SectionId = keyof SiteSections;

export interface Site {
  sections: SiteSections;
}

/** Todo lo que necesita la tienda en una sola carga. */
export interface Storefront {
  brand: Brand;
  site: Site;
  categories: Category[];
  products: Product[];
}

export interface AdminUser {
  email: string;
}

/** Una línea de la bolsa de compras. */
export interface CartLine {
  /** productId + tono: identifica la línea. */
  key: string;
  productId: string;
  name: string;
  shade: string;
  qty: number;
  /** Precio al agregar (se actualiza con el catálogo vigente). */
  price: number | null;
  image: string;
}
