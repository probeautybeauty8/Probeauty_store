/** Los cuatro módulos del panel y su dirección (?modulo=…). */
import { type ComponentType } from 'react';
import { Package, PanelsTopLeft, Settings as SettingsIcon, Tags } from 'lucide-react';
import CategoriesPage from '@/features/admin/categories/CategoriesPage';
import ProductsPage from '@/features/admin/products/ProductsPage';
import SettingsPage from '@/features/admin/settings/SettingsPage';
import WebsitePage from '@/features/admin/website/WebsitePage';

export type ModId = 'productos' | 'categorias' | 'sitio' | 'configuracion';

export const MODULES: {
  id: ModId;
  label: string;
  short: string;
  group: string;
  Icon: ComponentType;
  View: ComponentType;
}[] = [
  { id: 'productos', label: 'Productos', short: 'Productos', group: 'Catálogo', Icon: Package, View: ProductsPage },
  { id: 'categorias', label: 'Categorías', short: 'Categorías', group: 'Catálogo', Icon: Tags, View: CategoriesPage },
  { id: 'sitio', label: 'Sitio web', short: 'Sitio', group: 'Tu página', Icon: PanelsTopLeft, View: WebsitePage },
  {
    id: 'configuracion',
    label: 'Configuración',
    short: 'Ajustes',
    group: 'Tu página',
    Icon: SettingsIcon,
    View: SettingsPage,
  },
];

export function readModule(): ModId {
  const m = new URLSearchParams(location.search).get('modulo');
  return (MODULES.some((x) => x.id === m) ? m : 'productos') as ModId;
}
