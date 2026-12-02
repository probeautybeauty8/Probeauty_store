# Pro Beauty — contexto para Claude

Tienda en línea de maquillaje (landing + bolsa de compras) donde **todas las compras se envían por WhatsApp**, con página de inicio de sesión propia y panel de administración de 4 módulos. Cliente de FETCHDEVS (desarrollador: Juan Manuel, Windows + VS Code + PowerShell). La dueña de la tienda es carismática y su color favorito es el lila.

**Idioma: todo en español** (textos de la página y del panel, comentarios del código, mensajes de commit y la conversación), tuteando, con voz cálida y elegante.

Contexto de producto y marca: `PRODUCT.md`. Sistema visual: `DESIGN.md`. Arquitectura: `docs/ARQUITECTURA.md`. Conexión a Supabase y Cloudinary: `docs/CONEXION.md`.

## Reglas del negocio (no romperlas)

- Guatemala: quetzales (Q), WhatsApp con +502 (un número de 8 dígitos recibe el 502 solo).
- Compra por WhatsApp: no hay pagos en línea. El mensaje del pedido (`src/core/whatsapp.ts`) debe seguir siendo bonito y profesional: saludo, productos con tono, cantidad × precio = subtotal, total, nombre y nota, cierre cordial. Tiene pruebas.
- Producto: **solo el nombre es obligatorio**; máximo **30 fotos**; la cantidad es opcional y se puede mostrar u ocultar.
- Panel con exactamente 4 módulos: Productos, Categorías, Sitio web (sin «Arma tu look»; video solo en las carátulas de la portada y en «Conóceme») y Configuración (**solo** logo y contactos). Botón «Ver la tienda».
- Portada: de 1 a 5 carátulas (3 de fábrica: «Lila editorial», «Negro elegante», «Romance»), cada una con su tipografía, botón con destino y fondo editable; pasan solas con barrita de tiempo estilo iOS y botón de pausa.
- Banner: sección debajo de «Cómo comprar», de lado a lado, con la imagen que suba la dueña (y versión de celular y enlace opcionales). Sin imagen se ve el banner de fábrica con sus productos.
- La ficha de producto y las preguntas frecuentes son de vidrio líquido (estilo iOS 18); la franja de contacto es negra de lado a lado.
- Logo: el trazo vectorizado de `Logo-probeauty.jpg`, sin redibujarlo. Se anima al cargar la tienda, el inicio de sesión y la 404, y en el pie al entrar en pantalla. Si la dueña sube su logo, se muestra su imagen **sin animar** en todos esos lugares; al quitarlo vuelve el animado.
- No inventar testimonios, cifras ni datos de la dueña. Los productos de ejemplo dicen «Marca de ejemplo».

## Comandos

```bash
npm install
npm run dev       # http://localhost:4321 · /login · /admin
npm run verify    # astro check + prettier + vitest + build (antes de cada commit)
npm run build     # dist/ estático
npm run format    # Prettier
npm run db:push   # aplica las migraciones nuevas en Supabase (SUPABASE_ACCESS_TOKEN)
npm run deploy    # compila y publica en Cloudflare Workers
```

Sin `.env` funciona en **modo demostración** (datos en IndexedDB del navegador; entra con cualquier correo y contraseña de 4+ caracteres). Con `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_PUBLISHABLE_KEY` usa Supabase.

## Arquitectura (resumen)

Capas `pages → features → shared → data → core`; solo se depende hacia abajo y los módulos de `features/` no se importan entre sí. Lo revisa `src/architecture.test.ts`.

- `src/core/`: dominio puro (tipos, validación, bolsa, formato, WhatsApp, secciones de fábrica). Sin React ni navegador.
- `src/data/`: contrato `Repository` con dos motores (`demo/` en IndexedDB y `supabase/`), medios (WebP 1800 px, subida firmada a Cloudinary, `cdn()`), y `storefront-cache.ts` (copia local de la tienda y la marca de logo propio).
- `src/shared/`: logo (`brand/`) y componentes comunes (`ui/`: Sheet, Toast, Media, íconos). `Sheet` bloquea el desplazamiento con un contador compartido (hojas una encima de otra) y solo la de arriba responde a Esc.
- `src/features/storefront|auth|admin/`: la tienda, el inicio de sesión y el panel.
- `src/styles/foundation|components|surfaces/`: tokens y base (`.glass`, `.liquid`), piezas compartidas, una hoja por página. La tienda tiene una hoja por sección en `surfaces/store/`, importadas en orden en `index.astro`. Las páginas importan `Base.astro` primero y su CSS después.
- Portada: `features/storefront/sections/Hero.tsx` + `sections/hero/` (fondos, medios, vitrina, `useAutoplay`, `useSwipe`). Editor en `features/admin/website/editors/HeroEditor.tsx`; banner en `editors/BannerEditor.tsx`.
- Panel: listas propias en lugar de las del sistema (`admin/shared/Select.tsx`: menú en computadora, hoja en celular; `QuickPicks.tsx`: opciones rápidas bajo un campo libre). Sin `<select>` ni `<datalist>` nativos. Color de los tonos: `admin/products/ShadePicker.tsx` (gotero sobre la foto, paleta de maquillaje, cuadro y barra de matiz) con la lógica en `core/color.ts`. Productos de 15 en 15.
- Sesión y contraseñas: `data/session-hint.ts` (dónde se guarda la sesión y una pista rápida de si hay una: la tienda muestra «Mi panel» y /login no enseña el formulario). Cambiar contraseña en el panel (`admin/shell/PasswordSheet.tsx`, pide la actual) y recuperarla desde /login (enlace de Supabase Auth que vuelve a /login para escribir la nueva). Reglas en `passwordProblem` (`core/validation.ts`).
- Cargador: `shared/ui/LipstickLoader.tsx` + `styles/components/loader.css` (labial que sube y brilla): bienvenida del panel, espera de /login con sesión y cápsula de la tienda en la primera visita.
- Animaciones al bajar: `surfaces/store/motion.css` (CSS ligado al desplazamiento) y, donde no existe (Firefox, Safari < 26), `features/storefront/reveal.ts`. En esos CSS se escriben las propiedades sueltas (`animation-name`…), nunca el atajo `animation:`: el minificador metía `animation-timeline` dentro del atajo y el navegador descartaba la regla.
- Cantidad: `trackStock` (llevar la cuenta: «Agotado» y límite de la bolsa) y `showQuantity` (decir en la tienda cuántas quedan) son dos opciones de cada producto (`shownStock`/`isSoldOut` en `core/cart.ts`).
- Catálogo adelantado: `index.astro` pide `storefront()` con un `fetch` en línea apenas llega el HTML y `data/storefront-prefetch.ts` lo entrega a la tienda (conversión compartida en `data/supabase/storefront-raw.ts`), sin esperar a supabase-js. `Base.astro` preconecta con Supabase y Cloudinary.
- Tarjeta de producto: la foto completa arriba y el vidrio abajo sobre el reflejo de la misma foto (miniatura de 32 px volteada y difuminada; también sirve de vista previa mientras carga). Inicio de sesión en el celular: `features/auth/LipstickStage.tsx` («Labial que sube»); plan de diseño en `.impeccable/surfaces/`.
- Respaldo: `npm run respaldo` (`scripts/respaldo.mjs`) guarda datos, fotos, videos y código en `../respaldos/`. Volver a lo de fábrica: `docs/TEXTOS-POR-DEFECTO.md` y `supabase/utilidades/restaurar-textos-de-fabrica.sql` (se pega a mano; no es migración; probado en `supabase/tests/restaurar-textos.test.ts`). Si cambias `DEFAULT_SITE` (`core/site.ts`), actualiza ese documento: una prueba avisa.
- Cambios en vivo: `data/notify.ts` avisa a las pestañas abiertas (BroadcastChannel `probeauty`) cuando se guarda algo; la tienda recarga sus datos con ese aviso, al volver con «atrás» y al regresar a la pestaña.
- `supabase/migrations/`: tablas, RLS y funciones (`storefront`, `soy_admin`, `reorder_categories`, `cloudinary_signature`). `supabase/tests/` las corre en PGlite.

## La tienda ya está en uso (desde el 1 de diciembre de 2026)

La dueña ya carga sus productos y personaliza la página. **Ningún cambio puede tocar sus datos**: productos, categorías, fotos, textos ni secciones guardadas.

- **Migraciones solo aditivas:** columnas o tablas nuevas, con un valor por defecto que no cambie lo que ya se ve. Nada de `update` ni `delete` sobre filas existentes, ni renombrar o borrar columnas.
- **Lo guardado en `settings` sigue valiendo:** un campo nuevo lleva su valor de fábrica en `core/site.ts` (`mergeSite` conserva lo que ella guardó). Si cambia el formato, va una conversión que lea el formato viejo.
- **Probar fuera de la tienda real:** en modo demostración o en un proyecto de Supabase aparte. En la tienda real solo se lee: no se crean, editan ni borran datos de prueba, ni se cambia la contraseña de la dueña.
- **Antes de aplicar una migración o publicar:** `npm run respaldo`.
- `supabase/utilidades/restaurar-textos-de-fabrica.sql` solo si la dueña lo pide.

## Reglas al cambiar código

- Mantén las capas. Lógica nueva y pura → `core/` con su prueba; acceso a datos → `data/` en **los dos** motores (demostración y Supabase).
- Cambios de base de datos: **una migración nueva** en `supabase/migrations/` (no edites la ya aplicada) y su caso en `supabase/tests/esquema.test.ts`.
- Diseño: usa los tokens de `src/styles/foundation/tokens.css` y respeta `DESIGN.md`. Lila y blanco dominan, lavanda solo de acento, tinta ciruela (#461646), vidrio solo en lo que flota, áreas táctiles de 44 px, sin rebotes (salvo el beso del logo) y sin etiquetas encima de los títulos.
- Islas: nada que dependa del navegador (localStorage, fecha, matchMedia) en el primer render; va en `useEffect`.
- Si la página carga algo de otro dominio, agrégalo en `public/_headers` (Content-Security-Policy).
- **Nunca** subas secretos: `.env` está en `.gitignore`. Solo las variables `PUBLIC_*` llegan al navegador. El API Secret de Cloudinary vive en Supabase Vault, nunca en el código.
- Commits en español y descriptivos, solo cuando el desarrollador lo pida. Antes: `npm run verify`.

## Estado (28 de noviembre de 2026)

Hecho y verificado (`npm run verify`: 0 errores, 71 pruebas; recorridos en Chrome a 1440 px y 390 px sin errores de consola):
- Tienda, inicio de sesión, panel de 4 módulos y página 404, en modo demostración.
- Migración de Supabase probada en PGlite (permisos, `storefront`, firma de Cloudinary).
- Segunda ronda de diseño: portada con 3 carátulas, cartelera de categorías, chat de WhatsApp automático, banner, ficha y preguntas de vidrio líquido, franja de contacto negra. La portada antigua guardada (un solo título) se convierte sola en la primera carátula (`mergeSite`).

Conectado y verificado (28 de noviembre de 2026):
- Supabase: proyecto `probeauty_dev` (ref `igdvnzhbyupxajsgpwrd`). Migraciones con la CLI (`npm run db:push`, `npm run db:status`; ver `docs/CONEXION.md`); las tres están aplicadas. Registro público cerrado. La dueña (`probeautybeauty8@gmail.com`) está en `private.admins`.
- Cloudinary: nube `valabess`, carpeta `probeauty`, secreto en Vault. Probado de punta a punta en celular: entrar, crear un producto con foto, verlo en la tienda (sin errores de consola).
- Teclado del celular: las hojas (`Sheet`) ya no devuelven el foco al botón que las abrió en cada tecla (usaban `onClose` como dependencia de un efecto).

Publicada (29 de noviembre de 2026): **https://probeauty.probeauty.workers.dev**, en la cuenta de Cloudflare de la tienda (Worker `probeauty`, sitio estático). Para actualizar: `npm run deploy` con `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` de esa cuenta (nunca con la sesión de wrangler de otra cuenta). En Supabase, Site URL es esa dirección y Redirect URLs incluye `…/**` y `http://localhost:4321/**`. Repositorio: `probeautybeauty8/Probeauty_store` (rama `main`).

Tercera ronda (29 de noviembre de 2026):
- Sección nueva «Video o foto» (`sections/MediaShow.tsx`, `reel.css`; editor en Sitio web): sin textos, versión de celular opcional, sonido al pasar en cuanto el navegador lo permite. Tiene el video promocional de 20 s (proyecto HyperFrames en `../video-promo`, `node tools/generar.mjs` y `render`).
- Tarjetas de producto y bolsa de vidrio líquido; botones `.btn--glass` y filtros de la tienda también. «Conóceme» de borde a borde con esquinas rectas. Inicio de sesión dividido con panel de frases (`auth/LoginShowcase.tsx`). Animaciones al desplazarse en `surfaces/store/motion.css`.
- La conversación del teléfono vuelve a empezar al regresar con «atrás» (`pageshow` con bfcache).
- Datos de prueba en Supabase: 5 categorías y 15 productos con fotos CC0 (StockSnap vía Openverse) en Cloudinary; contactos de su Instagram (WhatsApp 36220244, @pro.beautygt, TikTok @pro.beautgt).

Cuarta ronda (29 de noviembre de 2026):
- Panel: productos de 15 en 15, la «Q» del precio alineada con el número, listas desplegables y opciones con el estilo de Pro Beauty (nada de la ventanita de Android), selector de color con gotero (sobre la foto del producto en cualquier equipo; el de pantalla solo en Chrome y Edge de computadora) y paleta de maquillaje.
- Desplazamiento trabado: al cerrar una hoja encima de otra, la de abajo ya no deja la página sin poder desplazarse.
- Categorías nuevas: la tienda abierta en otra pestaña se actualiza sola.
- Video: en la escena de WhatsApp, «Envíos a toda Guatemala» es una cápsula debajo del título (ya no se encima en 9:16). Subido de nuevo a Cloudinary.

Quinta ronda (29 de noviembre de 2026):
- Ícono de WhatsApp oficial (trazo de Simple Icons, CC0) en lugar del dibujado a mano.
- Cantidad: «Llevar la cuenta de las piezas» y «Mostrar en la tienda cuántas quedan» por separado (migración `20261129000000_cantidad_visible_aparte.sql`); mostrar empieza apagado. «¡Queda 1!» en singular.
- Sin destello del login al pasar de la tienda al panel; labial animado mientras carga.
- Cambiar contraseña (panel) y recuperarla por correo (/login). El correo de Supabase sale en inglés: el plan gratuito con su correo propio no deja cambiar la plantilla (hace falta un SMTP propio); además solo envía 2 correos por hora y solo a correos del equipo del proyecto.
- Animaciones al bajar: estaban rotas en la tienda publicada (minificador); arregladas, y con respaldo para Firefox y Safari anterior a 26.

Sexta ronda (29 de noviembre de 2026):
- Tarjetas de producto con la foto completa (nada encima) y el vidrio debajo tomando el color del producto. Fotos más rápidas: catálogo adelantado, preconexiones y miniatura difuminada al instante.
- Categorías «diagonal de vidrio»: cápsula de vidrio líquido, resplandor del color de cada foto, brillo al pasar y flechas de vidrio. Arreglado: la fila (y los carriles) arrancaban corridos porque la animación de entrada movía el punto de enganche del desplazamiento.
- Inicio de sesión: nuevo en el celular («Labial que sube») y con más efectos en la computadora; textos generales (no dicen qué hay adentro) y en la tienda el acceso es solo un ícono.

Pendiente:
1. Cambiar los productos de prueba por los reales (fotos y precios) y confirmar los textos de la página.
2. Después de la construcción: revocar los tokens usados y cambiar el API Secret de Cloudinary y la secret key de Supabase.
