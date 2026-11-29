import { describe, expect, it } from 'vitest';
import { averageRgba, hexToHsv, hsvToHex, isDark, MAKEUP_PALETTE, normalizeHex } from './color';

describe('colores de los tonos', () => {
  it('acepta hex de 3 o 6 cifras, con o sin #, y rechaza lo demás', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(normalizeHex('c8183c')).toBe('#c8183c');
    expect(normalizeHex(' #C8183C ')).toBe('#c8183c');
    expect(normalizeHex('rojo')).toBeNull();
    expect(normalizeHex('#12345')).toBeNull();
  });

  it('hex → HSV → hex vuelve al mismo color', () => {
    for (const hex of ['#c8183c', '#efdffa', '#141014', '#ffffff', '#000000', '#5a2259', ...MAKEUP_PALETTE[0]!.colors])
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
  });

  it('el rojo puro tiene matiz 0 y el gris no tiene saturación', () => {
    expect(hexToHsv('#ff0000')).toEqual({ h: 0, s: 1, v: 1 });
    expect(hexToHsv('#808080').s).toBe(0);
  });

  it('distingue colores oscuros de claros', () => {
    expect(isDark('#141014')).toBe(true);
    expect(isDark('#5a2259')).toBe(true);
    expect(isDark('#f6dcc8')).toBe(false);
  });

  it('el gotero promedia la muestra e ignora lo transparente', () => {
    expect(averageRgba([255, 0, 0, 255, 0, 0, 255, 255])).toBe('#800080');
    expect(averageRgba([10, 20, 30, 255, 200, 200, 200, 0])).toBe('#0a141e');
  });

  it('la paleta trae seis familias de seis tonos válidos', () => {
    expect(MAKEUP_PALETTE).toHaveLength(6);
    for (const g of MAKEUP_PALETTE) {
      expect(g.colors).toHaveLength(6);
      for (const c of g.colors) expect(normalizeHex(c)).toBe(c);
    }
  });
});
