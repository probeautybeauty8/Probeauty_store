# Trabajar en Pro Beauty (guía para el equipo)

Cómo bajar el proyecto, levantarlo en tu computadora, hacer tu rama y proponer cambios.

> Para entender con qué servicios habla el proyecto (Supabase, Cloudinary, Cloudflare, WhatsApp), lee [docs/GUIA-EQUIPO.md](docs/GUIA-EQUIPO.md).

## 1. Lo que necesitas

- [Git](https://git-scm.com) y [Node.js](https://nodejs.org) **22.12 o más nuevo** (revísalo con `node -v`).
- [VS Code](https://code.visualstudio.com) con las extensiones **Astro** y **Prettier** (recomendado).
- **Acceso de escritura al repositorio** para subir ramas. El encargado te invita con tu usuario de GitHub; acepta la invitación en el correo o en <https://github.com/probeautybeauty8/Probeauty_store/invitations>. Sin invitación igual puedes clonar el proyecto, pero no subir ramas.

## 2. Bajar el proyecto y levantarlo

```bash
git clone https://github.com/probeautybeauty8/Probeauty_store.git
cd Probeauty_store
npm install
npm run dev
```

Abre en el navegador:

- Tienda: <http://localhost:4321>
- Inicio de sesión: <http://localhost:4321/login>
- Panel: <http://localhost:4321/admin>

### Modo demostración (lo normal para trabajar)

Sin archivo `.env` el proyecto funciona solo, con productos de ejemplo («Marca de ejemplo») guardados en tu navegador. Entra al panel con **cualquier correo y una contraseña de 4 caracteres o más**. Nada de lo que hagas toca la tienda real.

Para volver a los datos de ejemplo: herramientas del navegador (F12) → **Application → Storage → Clear site data**.

### Con los datos reales (solo cuando haga falta)

1. Copia el ejemplo de variables:
   - PowerShell: `Copy-Item .env.example .env`
   - Git Bash, Mac o Linux: `cp .env.example .env`
2. Pide al encargado los dos valores públicos (`PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_PUBLISHABLE_KEY`) y escríbelos en `.env`.
3. Detén y vuelve a correr `npm run dev`.

La tienda local mostrará el catálogo real. **Cuidado:** el panel local escribe en la base de datos **real** si entras con una cuenta de administradora. Para probar cambios usa el modo demostración, o tu propio proyecto gratis de Supabase siguiendo [docs/CONEXION.md](docs/CONEXION.md).

`.env` nunca se sube a GitHub (ya está en `.gitignore`).

## 3. Tu rama

Nunca trabajes directo en `main`. Antes de empezar algo nuevo:

```bash
git switch main
git pull
git switch -c mejora/filtro-por-precio
```

Nombres de rama: cortos, en minúsculas, con guiones y sin acentos ni ñ.

| Empieza con  | Para                           |
| ------------ | ------------------------------ |
| `mejora/`    | algo nuevo                     |
| `arreglo/`   | un error                       |
| `diseno/`    | cambios visuales               |
| `contenido/` | textos, fotos o datos de ejemplo |
| `docs/`      | documentación                  |

## 4. Antes de subir tus cambios

```bash
npm run verify
```

Revisa tipos, formato, pruebas y que el proyecto compile. Si solo falla el formato, corre `npm run format` y vuelve a probar. Revisa también tu cambio en el celular (390 px de ancho; en las herramientas del navegador, el ícono de teléfono) y en computadora, sin errores en la consola.

Los commits van **en español** y dicen qué cambia para la clienta o para la dueña:

```bash
git add -A
git commit -m "Tienda: filtro por precio en el catálogo"
git push -u origin mejora/filtro-por-precio
```

## 5. Pull request

1. En GitHub aparece **Compare & pull request**; la base es `main`.
2. Describe qué cambia, cómo probarlo y agrega capturas en celular y en computadora.
3. Otra persona del equipo lo revisa y el encargado lo une a `main`.

Si `main` avanzó mientras trabajabas, actualiza tu rama:

```bash
git switch mejora/filtro-por-precio
git pull origin main
```

## 6. Quién publica y quién toca la base de datos

> **La tienda ya está en uso:** la dueña carga sus productos y personaliza la página. Ningún cambio puede tocar sus datos. Prueba siempre en modo demostración o en tu propio Supabase, y en la base real solo agrega cosas nuevas (columnas o tablas con valor por defecto); nunca cambies ni borres lo que ya existe.

- **Publicar la tienda** (`npm run deploy`) lo hace solo el encargado: usa la cuenta de Cloudflare de la tienda. Unir a `main` no publica nada solo.
- **Base de datos:** nunca cambies tablas a mano en el panel de Supabase. Agrega una migración nueva en `supabase/migrations/` (fecha al inicio del nombre; no edites las que ya están) y su prueba en `supabase/tests/esquema.test.ts`. El encargado la aplica con `npm run db:push`.
- **Fotos:** Cloudinary se configura dentro de Supabase. En modo demostración las fotos quedan en tu navegador.

## 7. Reglas del proyecto

- **Secretos:** nunca en el código ni en un commit. Solo las variables `PUBLIC_*` llegan al navegador.
- **Capas:** `pages → features → shared → data → core`; solo se depende hacia abajo y los módulos de `features/` no se importan entre sí. Lo revisa una prueba (`src/architecture.test.ts`).
- **Diseño:** textos en español, áreas táctiles de 44 px y los colores y medidas de `src/styles/foundation/tokens.css`. Las reglas visuales están en [DESIGN.md](DESIGN.md).
- **Islas de React:** nada que dependa del navegador (localStorage, fecha, `matchMedia`) en el primer render; va en `useEffect`.
- **Otros dominios:** si la página carga algo de otro dominio, agrégalo a la política de `public/_headers`.
- **Animaciones al desplazarse:** se escriben con las propiedades sueltas (`animation-name`, `animation-timeline`…), nunca con el atajo `animation:`. Al compilar, el atajo las rompe.

## 8. Mapa rápido

| Carpeta                  | Qué hay                                                                  |
| ------------------------ | ------------------------------------------------------------------------ |
| `src/pages/`             | Las páginas: tienda, inicio de sesión, panel y 404.                       |
| `src/features/`          | La tienda (`storefront`), el inicio de sesión (`auth`) y el panel (`admin`). |
| `src/shared/`            | Logo y componentes comunes (hojas, avisos, fotos, cargador del labial).  |
| `src/data/`              | Datos: modo demostración y Supabase, fotos (Cloudinary).                 |
| `src/core/`              | Reglas puras con sus pruebas: bolsa, validación, formato, WhatsApp.      |
| `src/styles/`            | Tokens, piezas comunes y una hoja por página o sección.                  |
| `supabase/migrations/`   | Tablas, permisos y funciones de la base de datos.                        |
| `docs/`                  | Arquitectura y conexión con Supabase y Cloudinary.                       |

Más detalle en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md). Si usas Claude Code, [CLAUDE.md](CLAUDE.md) le da el contexto del proyecto.

## 9. Problemas comunes

- **PowerShell dice que «la ejecución de scripts está deshabilitada»:** usa `npm.cmd run dev` o, una sola vez, `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- **El puerto 4321 está ocupado:** `npm run dev -- --port 4322`.
- **Cambiaste `.env` y no se nota:** detén `npm run dev` y vuelve a correrlo.
- **El panel te regresa al inicio de sesión:** en modo demostración entra con cualquier correo; con los datos reales necesitas una cuenta de administradora.
- **`npm install` falla por la versión de Node:** instala Node 22.12 o más nuevo.
