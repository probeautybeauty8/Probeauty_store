/** Estado compartido de la tienda: bolsa (guardada en el navegador), ficha abierta, filtro y avisos. */
import { atom } from 'nanostores';
import { addLine, removeLine, setQty, syncLines } from '@/core/cart';
import type { CartLine, Product } from '@/core/types';

const CART_KEY = 'pb-bolsa-v1';

export const $cart = atom<CartLine[]>([]);
export const $bagOpen = atom(false);
export const $openProduct = atom<string | null>(null);
/** Categoría elegida en la tienda (id) o '' para todas. */
export const $category = atom('');

let loaded = false;

/** Lee la bolsa guardada (solo en el navegador, después de hidratar). */
export function loadCart(products?: Product[]): void {
  if (!loaded) {
    loaded = true;
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) $cart.set(JSON.parse(raw) as CartLine[]);
    } catch {
      /* bolsa vacía */
    }
    $cart.listen((lines) => {
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(lines));
      } catch {
        /* navegador sin almacenamiento */
      }
    });
  }
  if (products) $cart.set(syncLines($cart.get(), products));
}

export const cartAdd = (p: Product, shade: string, qty: number) => $cart.set(addLine($cart.get(), p, shade, qty));
export const cartSetQty = (key: string, qty: number, p?: Product) => $cart.set(setQty($cart.get(), key, qty, p));
export const cartRemove = (key: string) => $cart.set(removeLine($cart.get(), key));
export const cartClear = () => $cart.set([]);
