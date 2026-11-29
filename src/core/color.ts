/** Colores de los tonos: conversiones entre hex, RGB y HSV (selector del panel) y la paleta de maquillaje. */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** h: 0–360, s y v: 0–1. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

/** «#ABC», «abc», «#aabbcc» → «#aabbcc»; cualquier otra cosa → null. */
export function normalizeHex(input: string): string | null {
  const m = input.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(m)) return `#${[...m].map((c) => c + c).join('')}`;
  if (/^[0-9a-f]{6}$/.test(m)) return `#${m}`;
  return null;
}

export function hexToRgb(hex: string): Rgb {
  const n = normalizeHex(hex) ?? '#000000';
  return { r: parseInt(n.slice(1, 3), 16), g: parseInt(n.slice(3, 5), 16), b: parseInt(n.slice(5, 7), 16) };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const h = (x: number) =>
    Math.round(Math.min(255, Math.max(0, x)))
      .toString(16)
      .padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function rgbToHsv({ r, g, b }: Rgb): Hsv {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === R) h = ((G - B) / d) % 6;
    else if (max === G) h = (B - R) / d + 2;
    else h = (R - G) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

export function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const c = v * s;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  const [r, g, b] =
    hh < 1 ? [c, x, 0] : hh < 2 ? [x, c, 0] : hh < 3 ? [0, c, x] : hh < 4 ? [0, x, c] : hh < 5 ? [x, 0, c] : [c, 0, x];
  const m = v - c;
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

export const hexToHsv = (hex: string): Hsv => rgbToHsv(hexToRgb(hex));
export const hsvToHex = (hsv: Hsv): string => rgbToHex(hsvToRgb(hsv));

/** El color es oscuro (para poner texto o íconos claros encima). */
export function isDark(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c: number) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) < 0.3;
}

/** Promedio de los píxeles RGBA de una muestra (el gotero toma un cuadrito, no un solo píxel). */
export function averageRgba(data: ArrayLike<number>): string {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let i = 0; i + 3 < data.length; i += 4) {
    if ((data[i + 3] ?? 0) < 8) continue; // transparente: no cuenta
    r += data[i] ?? 0;
    g += data[i + 1] ?? 0;
    b += data[i + 2] ?? 0;
    n++;
  }
  return n ? rgbToHex({ r: r / n, g: g / n, b: b / n }) : '#ffffff';
}

/** Paleta de maquillaje del selector: familias de tonos que se venden en la tienda. */
export const MAKEUP_PALETTE: { name: string; colors: string[] }[] = [
  { name: 'Nudes', colors: ['#f6dcc8', '#ecc3a8', '#dcaa8c', '#c68e70', '#a86f54', '#7a4c38'] },
  { name: 'Rosas', colors: ['#f9cfd8', '#f4a7b9', '#ec7f9b', '#d95b80', '#c13d68', '#9c2a55'] },
  { name: 'Rojos y vinos', colors: ['#e2453c', '#c8183c', '#a3263f', '#841f3a', '#6e1630', '#4d0f23'] },
  { name: 'Corales y duraznos', colors: ['#ffc2a6', '#ff9e7d', '#ff7f66', '#f2645a', '#e0884f', '#c96b3c'] },
  { name: 'Lilas y malvas', colors: ['#efdffa', '#d3b0ee', '#b98ae0', '#935dc3', '#8a4887', '#5a2259'] },
  { name: 'Cafés y básicos', colors: ['#8b5a3c', '#6b4226', '#4a2c20', '#2b1a14', '#141014', '#ffffff'] },
];
