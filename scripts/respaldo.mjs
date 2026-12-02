#!/usr/bin/env node
/**
 * Respaldo de la tienda publicada: los datos de Supabase (con la sesión de la dueña, así entran también los
 * productos ocultos), todas las fotos y videos de Cloudinary y una copia del código (git bundle).
 *
 * Uso (las llaves van en el entorno, nunca en un archivo del proyecto):
 *   RESPALDO_CORREO=correo@ejemplo.com RESPALDO_CLAVE=... npm run respaldo
 *   npm run respaldo -- ../otra-carpeta        (carpeta de destino opcional)
 *
 * Lee PUBLIC_SUPABASE_URL y PUBLIC_SUPABASE_PUBLISHABLE_KEY del entorno o de .env.
 * Por defecto escribe en ../respaldos/AAAA-MM-DD_HHMM (fuera del repositorio).
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { PUBLIC_SUPABASE_URL: url, PUBLIC_SUPABASE_PUBLISHABLE_KEY: key, RESPALDO_CORREO, RESPALDO_CLAVE } = process.env;

if (!url || !key || !RESPALDO_CORREO || !RESPALDO_CLAVE) {
  console.error(
    'Faltan datos. Define RESPALDO_CORREO y RESPALDO_CLAVE (la cuenta de la dueña) y, si no hay .env,\n' +
      'PUBLIC_SUPABASE_URL y PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
  );
  process.exit(1);
}

const dos = (n) => String(n).padStart(2, '0');
const ahora = new Date();
const fecha = `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
const sello = `${fecha}_${dos(ahora.getHours())}${dos(ahora.getMinutes())}`;
const destino = resolve(raiz, process.argv[2] ?? join('..', 'respaldos', sello));

const guardar = async (ruta, contenido) => {
  const completa = join(destino, ruta);
  await mkdir(dirname(completa), { recursive: true });
  await writeFile(completa, contenido);
};
const json = (v) => `${JSON.stringify(v, null, 2)}\n`;

// ---------- 1 · Datos ----------
const entrada = await fetch(`${url}/auth/v1/token?grant_type=password`, {
  method: 'POST',
  headers: { apikey: key, 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: RESPALDO_CORREO, password: RESPALDO_CLAVE }),
});
const sesion = await entrada.json();
if (!entrada.ok || !sesion.access_token) {
  console.error(`No se pudo iniciar sesión: ${sesion.msg ?? sesion.error_description ?? entrada.status}`);
  process.exit(1);
}
const autorizado = { apikey: key, Authorization: `Bearer ${sesion.access_token}` };

/** Todas las filas de una tabla, de mil en mil. */
async function leerTabla(tabla, orden) {
  const filas = [];
  for (let desde = 0; ; desde += 1000) {
    const r = await fetch(`${url}/rest/v1/${tabla}?select=*&order=${orden}`, {
      headers: { ...autorizado, Range: `${desde}-${desde + 999}` },
    });
    if (!r.ok) throw new Error(`No se pudo leer «${tabla}»: ${r.status} ${await r.text()}`);
    const lote = await r.json();
    filas.push(...lote);
    if (lote.length < 1000) return filas;
  }
}

const [configuracion, categorias, productos] = await Promise.all([
  leerTabla('settings', 'id'),
  leerTabla('categories', 'sort'),
  leerTabla('products', 'created_at'),
]);
const publica = await (
  await fetch(`${url}/rest/v1/rpc/storefront`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: '{}',
  })
).json();

await guardar('datos/configuracion.json', json(configuracion));
await guardar('datos/categorias.json', json(categorias));
await guardar('datos/productos.json', json(productos));
await guardar('datos/tienda-publica.json', json(publica));
console.log(`Datos: ${categorias.length} categorías, ${productos.length} productos.`);

// ---------- 2 · Fotos y videos ----------
const direcciones = new Set();
(function recorrer(valor) {
  if (typeof valor === 'string') {
    if (/^https:\/\/res\.cloudinary\.com\/\S+$/.test(valor)) direcciones.add(valor);
  } else if (Array.isArray(valor)) valor.forEach(recorrer);
  else if (valor && typeof valor === 'object') Object.values(valor).forEach(recorrer);
})([configuracion, categorias, productos]);

/** Dónde queda cada archivo: media/<imagen|video>/<carpeta de Cloudinary>/<nombre>. */
function rutaLocal(direccion) {
  const m = direccion.match(/\/(image|video)\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(probeauty\/[^?#]+)$/);
  if (m) return join('media', m[1], ...m[2].split('/'));
  const huella = createHash('sha1').update(direccion).digest('hex').slice(0, 12);
  return join('media', 'otros', `${huella}${direccion.match(/\.\w{2,5}$/)?.[0] ?? ''}`);
}

const manifiesto = [];
const fallas = [];
const pendientes = [...direcciones];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let d = pendientes.pop(); d; d = pendientes.pop()) {
      try {
        const r = await fetch(d);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const bytes = Buffer.from(await r.arrayBuffer());
        if (!bytes.length) throw new Error('archivo vacío');
        const archivo = rutaLocal(d);
        await guardar(archivo, bytes);
        manifiesto.push({
          direccion: d,
          archivo: archivo.replaceAll('\\', '/'),
          bytes: bytes.length,
          sha256: createHash('sha256').update(bytes).digest('hex'),
        });
      } catch (e) {
        fallas.push({ direccion: d, motivo: e.message });
      }
    }
  }),
);
manifiesto.sort((a, b) => a.archivo.localeCompare(b.archivo));
await guardar('media/manifiesto.json', json(manifiesto));
const megas = manifiesto.reduce((a, f) => a + f.bytes, 0) / 1024 / 1024;
console.log(`Fotos y videos: ${manifiesto.length} de ${direcciones.size} (${megas.toFixed(1)} MB).`);
for (const f of fallas) console.error(`  ✗ ${f.direccion}: ${f.motivo}`);

// ---------- 3 · Código ----------
let codigo = 'no se pudo copiar (¿no hay Git?)';
let sinGuardar = false;
try {
  const git = (...args) => execFileSync('git', ['-C', raiz, ...args], { encoding: 'utf8' }).trim();
  const version = git('rev-parse', 'HEAD');
  sinGuardar = git('status', '--porcelain') !== '';
  git('bundle', 'create', join(destino, 'codigo.bundle'), '--all');
  codigo = `codigo.bundle (versión ${version.slice(0, 7)}${sinGuardar ? '; hay cambios sin commit que NO entran' : ''})`;
} catch {
  /* se deja el aviso */
}
console.log(`Código: ${codigo}.`);

// ---------- 4 · LEEME ----------
await guardar(
  'LEEME.md',
  `# Respaldo de Pro Beauty · ${sello.replace('_', ' ')}

Copia de lo que había publicado en la tienda en ese momento.

| Carpeta o archivo | Qué es |
| ----------------- | ------ |
| \`datos/configuracion.json\` | Textos, diseño y secciones de la página (\`site\`) y la marca: logo y contactos (\`brand\`). |
| \`datos/categorias.json\` | ${categorias.length} categorías, con su foto, orden y si están visibles. |
| \`datos/productos.json\` | ${productos.length} productos, **incluidos los ocultos**, con tonos, precios y existencias. |
| \`datos/tienda-publica.json\` | Lo que ve un visitante (la respuesta de \`storefront()\`). |
| \`media/\` | ${manifiesto.length} fotos y videos (${megas.toFixed(1)} MB) tal como están en Cloudinary, con la misma estructura de carpetas. \`media/manifiesto.json\` dice de qué dirección vino cada uno y su huella (SHA-256). |
| \`codigo.bundle\` | El código completo con su historial. Se abre con \`git clone codigo.bundle carpeta\`. |

${fallas.length ? `## ⚠️ No se pudieron bajar ${fallas.length} archivos\n\n${fallas.map((f) => `- ${f.direccion} (${f.motivo})`).join('\n')}\n\n` : ''}## Qué NO incluye

- Las **cuentas y contraseñas** de Supabase Auth.
- El **API Secret de Cloudinary** (vive en el Vault de Supabase).
- La configuración de Cloudflare (está en \`wrangler.jsonc\`, dentro del código).

## Cómo volver a algo de aquí

- **Textos y diseño de fábrica:** ver \`docs/TEXTOS-POR-DEFECTO.md\` del proyecto.
- **Una foto perdida:** está en \`media/\`; se vuelve a subir desde el panel.
- **La base de datos entera:** la estructura sale de \`supabase/migrations/\` (\`npm run db:push\`) y las filas, de los JSON de \`datos/\`.
- **El código:** también está en GitHub; el \`.bundle\` es por si GitHub faltara.
`,
);

console.log(`\nListo: ${destino}`);
process.exit(fallas.length ? 2 : 0);
