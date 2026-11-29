/**
 * Prueba de arquitectura: las capas solo dependen hacia abajo.
 *
 *   pages → features → shared → data → core
 *
 *  - core/     dominio puro: no conoce React, el navegador, los datos ni la interfaz.
 *  - data/     infraestructura (repositorios, medios): solo usa core.
 *  - shared/   interfaz común (marca y componentes): usa core y data, nunca features.
 *  - features/ módulos (tienda, inicio de sesión, panel): independientes entre sí.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('.', import.meta.url));

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx|astro)$/.test(name) && !name.endsWith('.test.ts') ? [p] : [];
  });
}

const imports = (file: string): string[] =>
  [...readFileSync(file, 'utf8').matchAll(/(?:import|export)[^'"]*?from\s+'([^']+)'|import\('([^']+)'\)/g)].map(
    (m) => m[1] ?? m[2] ?? '',
  );

const layerOf = (file: string) => relative(SRC, file).split(sep)[0];

const RULES: Record<string, { forbid: RegExp; reason: string }> = {
  core: {
    forbid: /^(@\/(data|shared|features)|react|nanostores|@nanostores|@supabase|@tanstack|lucide-react)/,
    reason: 'el dominio es puro',
  },
  data: { forbid: /^(@\/(shared|features)|react|lucide-react|@tanstack)/, reason: 'los datos no conocen la interfaz' },
  shared: { forbid: /^@\/features/, reason: 'la interfaz común no depende de un módulo' },
};

describe('arquitectura por capas', () => {
  const all = files(SRC);

  it('hay archivos en cada capa', () => {
    for (const layer of ['core', 'data', 'shared', 'features', 'pages']) {
      expect(
        all.some((f) => layerOf(f) === layer),
        layer,
      ).toBe(true);
    }
  });

  for (const [layer, rule] of Object.entries(RULES)) {
    it(`${layer}/ solo depende de capas inferiores (${rule.reason})`, () => {
      const bad = all
        .filter((f) => layerOf(f) === layer)
        .flatMap((f) =>
          imports(f)
            .filter((s) => rule.forbid.test(s))
            .map((s) => `${relative(SRC, f)} → ${s}`),
        );
      expect(bad).toEqual([]);
    });
  }

  it('los módulos de features/ no se importan entre sí', () => {
    const bad = all
      .filter((f) => layerOf(f) === 'features')
      .flatMap((f) => {
        const own = relative(SRC, f).split(sep)[1];
        return imports(f)
          .filter((s) => s.startsWith('@/features/') && s.split('/')[2] !== own)
          .map((s) => `${relative(SRC, f)} → ${s}`);
      });
    expect(bad).toEqual([]);
  });
});
