# Arquitectura de Pro Beauty

Pro Beauty es un sitio **estático** (Astro 7) con **islas de React 19** y TypeScript estricto. Tiene cuatro páginas:

| Ruta     | Archivo                  | Qué es                                                                            |
| -------- | ------------------------ | --------------------------------------------------------------------------------- |
| `/`      | `src/pages/index.astro`  | La tienda: bienvenida con el logo animado + isla `StoreApp` (`client:load`).       |
| `/login` | `src/pages/login.astro`  | Inicio de sesión con la escena floral (`LoginApp`, `client:load`).                 |
| `/admin` | `src/pages/admin.astro`  | El panel (`AdminApp`, `client:only`): la sesión vive en el navegador.              |
| 404      | `src/pages/404.astro`    | Enlace roto: el logo, qué pasó y el camino de vuelta (`NotFound`, `client:load`). |

No hay servidor propio: los datos y la sesión están en **Supabase** y las fotos y videos en **Cloudinary**. Sin Supabase configurado, todo funciona en **modo demostración** con los datos guardados en el navegador.

## Capas

El código está ordenado en capas. Cada capa solo puede usar las que están debajo de ella:

```
pages      →  páginas de Astro: arman la página y montan una isla
features   →  módulos de la aplicación: storefront (tienda), auth (inicio de sesión), admin (panel)
shared     →  interfaz común: marca (logo) y componentes (hoja, avisos, medios, íconos)
data       →  infraestructura: repositorios (demostración y Supabase), medios, copia local
core       →  dominio puro: tipos, reglas, validación, formato, mensaje de WhatsApp
```

Reglas (las revisa `src/architecture.test.ts` en cada `npm run verify`):

- `core/` es puro: no conoce React, el navegador, Supabase ni la interfaz. Por eso se prueba sin navegador.
- `data/` solo usa `core/`. No importa React ni componentes.
- `shared/` usa `core/` y `data/`, nunca `features/`.
- Los módulos de `features/` no se importan entre sí: la tienda, el inicio de sesión y el panel son independientes.

## Carpetas

```
src/
├── core/                       Dominio (sin dependencias)
│   ├── types.ts                Product, Category, Brand, Contacts, Site, Storefront, CartLine…
│   ├── config.ts               Nombre, país (Guatemala: GTQ, +502), máximo de fotos (5)
│   ├── site.ts                 Secciones, carátulas y textos de fábrica; mergeSite/mergeBrand (lo guardado +
│   │                           lo de fábrica, validado: diseños de carátula, enlaces seguros del banner)
│   ├── validation.ts           Reglas al guardar: solo el nombre es obligatorio, máximo 30 fotos…
│   ├── cart.ts                 Reglas de la bolsa (líneas por producto + tono, límites de cantidad)
│   ├── whatsapp.ts             Mensaje del pedido, de una consulta y del saludo; enlace wa.me
│   └── format.ts               Precios, teléfonos, redes, {contactos} en textos, *énfasis*
├── data/                       Infraestructura
│   ├── repository.ts           Contrato Repository (lo cumplen los dos motores)
│   ├── index.ts                getRepository(): Supabase si hay variables; si no, demostración
│   ├── storefront-cache.ts     Última copia de la tienda en el navegador (y la marca de logo propio)
│   ├── demo/                   Motor de demostración: IndexedDB + catálogo de ejemplo
│   ├── supabase/               Motor de Supabase + conversión filas ↔ dominio (mappers.ts)
│   └── media/                  Compresión a WebP, subida firmada a Cloudinary, fotos locales (demo)
├── shared/
│   ├── brand/                  Logo animado (trazos en LogoSprite.astro), logo propio, sin foto
│   └── ui/                     Sheet (hoja), Toast (avisos), Media (imagen/video), íconos de redes
├── features/
│   ├── storefront/             La tienda: StoreApp, secciones, componentes, estado de la bolsa
│   ├── auth/                   Inicio de sesión y escena floral
│   └── admin/                  Panel: shell (marco y navegación), products, categories, website, settings
│                               (website/editors/: editores de la portada y del banner)
├── layouts/Base.astro          <head>, fuentes, tokens, trazos del logo y la marca de logo propio
├── pages/                      Las cuatro páginas
└── styles/
    ├── foundation/             tokens.css (colores, negro, vidrio y vidrio líquido, sombras, tipos, movimiento)
    │                           y base.css (botones, .glass, .liquid, esqueletos)
    ├── components/             logo.css y sheet.css (piezas compartidas)
    └── surfaces/               login, admin y not-found (una hoja por página) y store/: la tienda, una hoja
                                por sección (base, hero, categories, products, about, how, banner, faq,
                                band, footer, product-sheet, bag), importadas en orden en index.astro
supabase/
├── migrations/                 Esquema, permisos (RLS) y funciones (se aplican en orden)
└── tests/                      Las migraciones corridas en PGlite (sin internet)
```

## Datos

### Un contrato, dos motores

`data/repository.ts` define todo lo que la aplicación puede pedir: la tienda (`storefront`), la sesión, productos, categorías, configuración y subir archivos. Lo cumplen dos motores:

- **Demostración** (`data/demo/`): guarda en IndexedDB (`probeauty-demo`). Las fotos se guardan como `idb:<id>` y se muestran con `resolveMedia`. Al guardar, avisa a las pestañas abiertas por `BroadcastChannel('probeauty')`, así la tienda se actualiza sola.
- **Supabase** (`data/supabase/`): la tienda lee todo con una sola llamada, `storefront()`. El panel lee y escribe en las tablas; las políticas de seguridad (RLS) solo dejan pasar a las administradoras.

`getRepository()` elige el motor una sola vez y lo carga bajo demanda (el código de Supabase no viaja si no se usa).

### La tienda

1. Muestra al instante la última copia guardada (`storefront-cache.ts`) y luego la pone al día.
2. Se actualiza al volver a la pestaña y cuando el panel guarda en la misma computadora.
3. La bolsa vive en `localStorage` (`pb-bolsa-v1`) y se sincroniza con el catálogo vigente: si un producto deja de existir o cambia de precio, la bolsa lo refleja.

### El panel

TanStack Query guarda los datos de cada módulo (`features/admin/shared/queries.ts`). Al guardar se invalida lo que cambió y la vista previa del sitio se recarga.

### Vista previa del Sitio web

El módulo Sitio web muestra la tienda en un iframe (`/?vista-previa=1`) y conversa con ella por `postMessage` (solo del mismo origen):

| Mensaje        | Dirección      | Para qué                                                    |
| -------------- | -------------- | ----------------------------------------------------------- |
| `pb:lista`     | tienda → panel | La tienda cargó y puede recibir borradores.                  |
| `pb:borrador`  | panel → tienda | Cambios sin guardar de las secciones (`site`), al momento.   |
| `pb:recargar`  | panel → tienda | Se guardó: descartar el borrador y volver a leer.            |
| `pb:ir`        | panel → tienda | Llevar la vista a una sección.                               |
| `pb:editar`    | tienda → panel | Tocaron una sección en la vista previa: abrir su editor.     |

## El mensaje de WhatsApp

`core/whatsapp.ts` arma el pedido con saludo, la lista (producto, tono, cantidad × precio = subtotal), el total, los productos con precio por confirmar, el nombre y la nota de la clienta, y un cierre cordial. El número sale de Configuración (con 8 dígitos se le agrega el 502). Está cubierto por pruebas (`whatsapp.test.ts`).

## El logo

- Los trazos del logo original están una sola vez en el HTML (`shared/brand/LogoSprite.astro`) y cada logo los reutiliza con `<use>`. La animación es solo CSS (`styles/components/logo.css`).
- La bienvenida de la tienda y la pantalla de carga del panel son HTML puro (`LogoSvg.astro`): aparecen antes que React.
- **Logo propio:** si la dueña sube su logo, `brand.logoUrl` deja de estar vacío y en todos lados se muestra su imagen sin animar. Para que el logo animado no se asome mientras carga, `Base.astro` lee la marca `pb-logo-propio` de `localStorage` antes de pintar y agrega `html.logo-propio`. `markOwnLogo()` la corrige en cuanto se conoce el dato real.

## Fotos y videos

1. El navegador comprime las fotos a WebP de máximo 1800 px (`data/media/images.ts`).
2. Supabase firma la subida (`cloudinary_signature`): el API Secret nunca sale de la base de datos.
3. El navegador sube directo a Cloudinary, con barra de progreso.
4. Al mostrar, `cdn()` pide a Cloudinary el tamaño justo y el mejor formato (`f_auto,q_auto,w_…`).

Si el navegador no puede convertir a WebP (Safari con HEIC), Cloudinary hace la conversión. Los videos (portada y «Conóceme») se suben tal cual, con un límite de 100 MB.

## Estilos

- `foundation/tokens.css` tiene todos los valores de diseño (lila, lavanda, ciruela, vidrio, sombras, radios, letras y curvas de movimiento). Úsalos siempre; no escribas colores sueltos.
- El sistema visual completo está en `DESIGN.md` (raíz del proyecto).
- Se respetan «reducir movimiento», «reducir transparencia» y «más contraste» del sistema.
- Las páginas importan primero `Base.astro` y después su CSS, para que el orden de la cascada sea siempre el mismo.
- La tienda tiene una hoja por sección en `styles/surfaces/store/`, importadas en `index.astro` en el orden de la página. Una sección nueva lleva su propia hoja.
- Dos materiales: `.glass` (vidrio claro casi opaco: menú, vitrina, hojas del panel) y `.liquid` (vidrio líquido transparente con borde de luz: la ficha de producto y las preguntas frecuentes). `.liquid` necesita `position` en el elemento.

## Seguridad

- Las variables `PUBLIC_*` son las únicas que llegan al navegador. La publishable key de Supabase es pública por diseño; la protección la dan las políticas de `supabase/migrations`.
- Visitantes: solo pueden llamar a `storefront()` (productos publicados, categorías visibles, marca y secciones). La cantidad disponible solo viaja si la dueña decidió mostrarla.
- Panel: las tablas solo aceptan cambios de correos en `private.admins` con el correo confirmado.
- Cloudinary: el API Secret vive en Supabase Vault; la firma solo acepta subcarpetas de `probeauty/` y los parámetros conocidos.
- `public/_headers`: política de seguridad de contenido y cabeceras para Cloudflare o Netlify. Si la página carga algo de otro dominio, agrégalo ahí.
- Enlaces que escribe la dueña (el del banner): `safeHref()` solo acepta `https://`, rutas (`/…`), secciones (`#…`), `mailto:` y `tel:`; cualquier otra cosa (`javascript:`, `data:`) se descarta al guardar y al mostrar.

## Pruebas

`npm run verify` corre, en orden:

1. `astro check`: tipos de TypeScript y de las páginas de Astro.
2. `prettier --check`: formato.
3. `vitest run`:
   - `src/core/*.test.ts`: reglas del dominio (mensaje de WhatsApp, bolsa, formato, validación, secciones).
   - `src/architecture.test.ts`: que las capas no se crucen.
   - `supabase/tests/esquema.test.ts`: corre las migraciones en PGlite (PostgreSQL en WebAssembly) con roles como los de Supabase y revisa permisos, `storefront()` y la firma de Cloudinary.
4. `astro build`.

## Cómo extender

**Un campo nuevo en el producto** (por ejemplo, «ingredientes»):

1. `core/types.ts` (`Product`) y `core/validation.ts`.
2. Una migración nueva en `supabase/migrations/` (`alter table … add column …`) y `data/supabase/mappers.ts`.
3. El formulario: `features/admin/products/product-form.ts` y `ProductEditor.tsx`.
4. Donde se muestra: `features/storefront/components/ProductSheet.tsx`.

**Una sección nueva de la página:**

1. `core/types.ts` (`SiteSections`) y `core/site.ts` (textos de fábrica y `SECTION_META`).
2. El editor en `features/admin/website/SectionEditor.tsx`.
3. El componente en `features/storefront/sections/` y su lugar en `StoreApp.tsx`, envuelto con `data-section="…"` para que la vista previa pueda abrir su editor.
4. Su hoja en `styles/surfaces/store/` e importarla en `pages/index.astro` en su lugar del orden.
5. Su ícono y resumen en `features/admin/website/section-summary.ts`.
