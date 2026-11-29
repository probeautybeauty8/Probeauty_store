/**
 * Catálogo de EJEMPLO para el modo demostración. Las ilustraciones (public/demo) y los precios
 * son de muestra: la dueña los reemplaza por sus productos, fotos y precios reales.
 */
import type { Category, Product } from '@/core/types';

const cat = (id: string, name: string, description: string, image: string, sort: number): Category => ({
  id,
  name,
  slug: id.replace('cat-', ''),
  description,
  image,
  visible: true,
  sort,
});

export const DEMO_CATEGORIES: Category[] = [
  cat('cat-labios', 'Labios', 'Labiales, gloss y delineadores.', '/demo/labial.svg', 0),
  cat('cat-ojos', 'Ojos', 'Sombras, máscaras y delineadores.', '/demo/paleta.svg', 1),
  cat('cat-rostro', 'Rostro', 'Bases, rubores e iluminadores.', '/demo/rubor.svg', 2),
  cat('cat-piel', 'Cuidado de la piel', 'Sérums, hidratantes y limpieza.', '/demo/serum.svg', 3),
  cat('cat-unas', 'Uñas', 'Esmaltes y cuidado de uñas.', '/demo/esmalte.svg', 4),
  cat('cat-accesorios', 'Accesorios', 'Brochas, esponjas y neceseres.', '/demo/brochas.svg', 5),
];

const base = {
  brand: 'Marca de ejemplo',
  compareAtPrice: null,
  skinType: '',
  benefits: '',
  howToUse: '',
  trackStock: false,
  showQuantity: false,
  stock: null,
  isNew: false,
  isFeatured: false,
  published: true,
  createdAt: '2026-11-01T12:00:00.000Z',
  updatedAt: '2026-11-01T12:00:00.000Z',
};

type DemoProduct = Partial<Product> & Pick<Product, 'id' | 'name' | 'categoryId' | 'description' | 'price' | 'images'>;

const prod = (p: DemoProduct, sort: number): Product => ({
  ...base,
  shades: [],
  size: '',
  finish: '',
  ...p,
  sort,
  createdAt: new Date(Date.UTC(2026, 10, 20 - sort)).toISOString(),
});

export const DEMO_PRODUCTS: Product[] = [
  prod(
    {
      id: 'demo-labial',
      name: 'Labial mate Velvet',
      categoryId: 'cat-labios',
      description: 'Color intenso de larga duración con un acabado mate suave que no reseca.',
      price: 85,
      compareAtPrice: 99,
      shades: [
        { name: 'Lila suave', hex: '#b48ad8' },
        { name: 'Ciruela', hex: '#6e2a5e' },
        { name: 'Rosa nude', hex: '#d49a9a' },
        { name: 'Malva', hex: '#9b5f86' },
      ],
      size: '3.5 g',
      finish: 'Mate',
      benefits: 'Fórmula cremosa con vitamina E.',
      howToUse: 'Aplica desde el centro del labio hacia las comisuras. Para más intensidad, aplica una segunda capa.',
      isNew: true,
      isFeatured: true,
      trackStock: true,
      showQuantity: true,
      stock: 6,
      images: ['/demo/labial.svg'],
    },
    0,
  ),
  prod(
    {
      id: 'demo-gloss',
      name: 'Gloss Cristal',
      categoryId: 'cat-labios',
      description: 'Brillo jugoso con un toque de color translúcido. Ligero y nada pegajoso.',
      price: 65,
      shades: [
        { name: 'Cristal', hex: '#eadcf5' },
        { name: 'Lavanda', hex: '#a99be8' },
      ],
      size: '6 ml',
      finish: 'Brillante',
      isFeatured: true,
      images: ['/demo/gloss.svg'],
    },
    1,
  ),
  prod(
    {
      id: 'demo-paleta',
      name: 'Paleta de sombras Lavanda Dreams',
      categoryId: 'cat-ojos',
      description:
        'Nueve tonos entre lilas, malvas y dorados, en acabados mate y satinado, para looks de día y de noche.',
      price: 180,
      size: '9 × 1.2 g',
      finish: 'Mate y satinado',
      isNew: true,
      isFeatured: true,
      images: ['/demo/paleta.svg'],
    },
    2,
  ),
  prod(
    {
      id: 'demo-mascara',
      name: 'Máscara Volumen Infinito',
      categoryId: 'cat-ojos',
      description: 'Pestañas con volumen y separación desde la primera capa.',
      price: 95,
      shades: [{ name: 'Negro intenso', hex: '#1d1320' }],
      size: '10 ml',
      images: ['/demo/mascara.svg'],
    },
    3,
  ),
  prod(
    {
      id: 'demo-rubor',
      name: 'Rubor en polvo Pétalo',
      categoryId: 'cat-rostro',
      description: 'Un rubor sedoso que se difumina fácil y deja un rubor natural.',
      price: 75,
      shades: [
        { name: 'Pétalo', hex: '#e7a6b8' },
        { name: 'Malva', hex: '#c487a8' },
      ],
      size: '5 g',
      finish: 'Satinado',
      isNew: true,
      images: ['/demo/rubor.svg'],
    },
    4,
  ),
  prod(
    {
      id: 'demo-base',
      name: 'Base Segunda Piel',
      categoryId: 'cat-rostro',
      description: 'Cobertura media que se siente ligera y deja la piel uniforme y luminosa.',
      price: null,
      shades: [
        { name: 'Marfil', hex: '#f0d7bd' },
        { name: 'Arena', hex: '#dcb48e' },
        { name: 'Canela', hex: '#b78358' },
      ],
      size: '30 ml',
      finish: 'Natural',
      skinType: 'Todo tipo de piel',
      images: ['/demo/base.svg'],
    },
    5,
  ),
  prod(
    {
      id: 'demo-serum',
      name: 'Sérum Glow',
      categoryId: 'cat-piel',
      description: 'Hidrata y aporta luminosidad. Ideal antes del maquillaje.',
      price: 150,
      size: '30 ml',
      skinType: 'Todo tipo de piel',
      benefits: 'Con niacinamida y ácido hialurónico.',
      howToUse: 'Aplica 3 o 4 gotas por la mañana y por la noche sobre la piel limpia.',
      isFeatured: true,
      images: ['/demo/serum.svg'],
    },
    6,
  ),
  prod(
    {
      id: 'demo-esmalte',
      name: 'Esmalte Lila Suave',
      categoryId: 'cat-unas',
      description: 'Color cremoso de secado rápido con brillo tipo gel.',
      price: 45,
      shades: [
        { name: 'Lila suave', hex: '#c7a6e6' },
        { name: 'Lavanda', hex: '#a99be8' },
        { name: 'Uva', hex: '#5d2a6a' },
      ],
      size: '12 ml',
      trackStock: true,
      showQuantity: true,
      stock: 0,
      images: ['/demo/esmalte.svg'],
    },
    7,
  ),
  prod(
    {
      id: 'demo-brochas',
      name: 'Set de brochas Pro Touch',
      categoryId: 'cat-accesorios',
      description: 'Cinco brochas suaves para base, polvo, rubor, sombras y difuminar.',
      price: 210,
      size: '5 piezas',
      isNew: true,
      images: ['/demo/brochas.svg'],
    },
    8,
  ),
];
