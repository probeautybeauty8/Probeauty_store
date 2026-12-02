# Guía del equipo: levantar Pro Beauty y entender sus conexiones

Todo lo que necesitas para correr el proyecto en tu computadora y saber con qué servicios externos habla. Para ramas y pull requests, lee también [CONTRIBUTING.md](../CONTRIBUTING.md).

## 1. Levantarlo en 5 minutos

**Necesitas:** [Git](https://git-scm.com), [Node.js](https://nodejs.org) 22.12 o más nuevo (`node -v`) y VS Code con las extensiones Astro y Prettier.

```bash
git clone https://github.com/probeautybeauty8/Probeauty_store.git
cd Probeauty_store
npm install
npm run dev
```

| Qué                | Dirección                      |
| ------------------ | ------------------------------ |
| Tienda             | <http://localhost:4321>        |
| Inicio de sesión   | <http://localhost:4321/login>  |
| Panel              | <http://localhost:4321/admin>  |

**No necesitas ninguna llave ni contraseña.** Sin archivo `.env` el proyecto arranca en **modo demostración**: productos de ejemplo guardados en tu navegador. En el inicio de sesión escribe **cualquier correo y una contraseña de 4 caracteres o más**. Nada de lo que hagas toca la tienda real.

Para borrar los datos de ejemplo y empezar de cero: F12 → **Application → Storage → Clear site data**.

### Comandos

| Comando             | Qué hace                                                                    |
| ------------------- | --------------------------------------------------------------------------- |
| `npm run dev`       | Servidor de desarrollo (puerto 4321).                                       |
| `npm run verify`    | Tipos, formato, pruebas y compilación. **Corre esto antes de cada commit.** |
| `npm run format`    | Da formato al código con Prettier.                                          |
| `npm test`          | Solo las pruebas.                                                           |
| `npm run build`     | Genera la tienda publicable en `dist/`.                                     |

## 2. Cómo está armado: servicios externos

Pro Beauty es una página **estática** (Astro + React) que habla con cuatro servicios. No hay servidor propio.

```
                      ┌───────────────┐
  Clienta / Dueña ──► │  Cloudflare   │  sirve la página (HTML, JS, CSS)
  (navegador)         └───────────────┘
        │
        ├──► Supabase ── datos (productos, categorías, textos) e inicio de sesión
        ├──► Cloudinary ─ fotos y videos
        └──► WhatsApp ── el pedido sale como un enlace con el mensaje ya escrito
```

| Servicio | Para qué sirve | Quién lo maneja |
| -------- | -------------- | --------------- |
| **Supabase** | Base de datos, inicio de sesión y reglas de seguridad | El encargado (Juan) |
| **Cloudinary** | Guarda y entrega las fotos y los videos | El encargado |
| **Cloudflare Workers** | Publica la tienda en internet | Solo el encargado |
| **GitHub** | El código y los pull requests | Todo el equipo |
| **WhatsApp** | Recibe los pedidos | La dueña (sin API) |

### 2.1 Supabase (datos y sesión)

- **Qué guarda:** productos, categorías, la configuración y las secciones de la página (`settings`).
- **Cómo lee la tienda:** con una sola función, `storefront()`, que devuelve lo publicado. Los visitantes **no** leen las tablas directamente.
- **Cómo escribe el panel:** con la sesión de la dueña. Las tablas tienen **RLS** (reglas por fila): solo escriben las cuentas que están en la tabla `private.admins`. El registro público está cerrado: nadie puede crearse una cuenta.
- **Dónde está el código:** `src/data/supabase/` (conexión y conversión de filas) y `supabase/migrations/` (tablas, permisos y funciones).
- **Cambiar la base de datos:** **nunca a mano** en el panel de Supabase. Agrega un archivo nuevo en `supabase/migrations/` (con la fecha al inicio; no edites los que ya están) y su prueba en `supabase/tests/esquema.test.ts`. Las pruebas corren la base completa en tu computadora (`npm test`), sin internet. Quien tenga acceso la aplica con `npm run db:push`.
- **Cambiar o recuperar contraseña:** desde el panel y desde `/login`. Supabase envía un enlace por correo (vale una hora). Con el plan gratis el correo sale en inglés, envía como máximo 2 por hora y solo a correos del equipo del proyecto.
- **No uses** `supabase config push`: subiría una configuración local de pruebas.

### 2.2 Cloudinary (fotos y videos)

- Las fotos se suben **directo desde el navegador a Cloudinary**, pero con una **firma** que da Supabase. El API Secret **nunca sale de Supabase** (vive cifrado en su Vault).
- **Flujo:** el panel pide una firma a la función `cloudinary_signature` → Supabase comprueba que sea administradora, valida la carpeta y firma → el navegador sube la foto → Cloudinary devuelve la dirección → se guarda en el producto.
- **Carpetas permitidas:** `probeauty/productos`, `categorias`, `sitio` y `logo`.
- **Antes de subir**, el navegador convierte la foto a WebP de máximo 2000 px. Al mostrarla, la función `cdn()` pide a Cloudinary el tamaño y el formato justos.
- **Dónde está el código:** `src/data/media/` (`cloudinary.ts` y `images.ts`), la función `upload` en `src/data/supabase/supabase-repository.ts` y `cloudinary_signature` en la migración inicial.
- **En modo demostración** las fotos quedan en tu navegador. No necesitas Cloudinary para trabajar.

### 2.3 Cloudflare Workers (publicación)

- `npm run deploy` compila y publica la carpeta `dist/` como sitio estático (`wrangler.jsonc`).
- Dirección actual: <https://probeauty.probeauty.workers.dev>.
- **Solo el encargado publica**, con la cuenta de Cloudflare de la tienda. Unir a `main` **no publica nada** por sí solo.
- La política de seguridad está en `public/_headers`. **Si tu cambio carga algo de otro dominio** (fuentes, imágenes, scripts), agrégalo ahí o el navegador lo bloqueará.

### 2.4 WhatsApp (pedidos)

No hay API ni servidor: al enviar el pedido se abre un enlace `wa.me` con el mensaje ya armado (`src/core/whatsapp.ts`). El número, las redes y el horario los edita la dueña en el panel, en **Configuración**.

### 2.5 Otros datos que conviene saber

- **Fuentes:** vienen dentro del proyecto (`@fontsource`); no se piden a Google.
- **Fotos de los productos de prueba:** son de licencia libre (CC0) y están en Cloudinary.
- **El video promocional** se hizo con HyperFrames en un proyecto aparte que **no está en este repositorio**. Si hay que rehacerlo, pídelo al encargado.

## 3. Datos reales, solo cuando haga falta

1. Copia el ejemplo: `Copy-Item .env.example .env` (PowerShell) o `cp .env.example .env`.
2. Pide al encargado dos valores **públicos**: `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Detén `npm run dev` y vuélvelo a correr.

⚠️ Con esos valores, si entras al panel con una cuenta de administradora, **escribes en la base de datos real**. Para probar cambios usa el modo demostración o tu propio proyecto gratis de Supabase (pasos en [CONEXION.md](CONEXION.md)).

## 4. Qué nunca se sube a GitHub

- `.env`, `.dev.vars` y cualquier llave: ya están en `.gitignore`.
- Tokens de Supabase (`sbp_…`), tokens de Cloudflare, la secret key de Supabase (`sb_secret_…`) y el API Secret de Cloudinary.
- Contraseñas de la dueña o de cualquier cuenta.

Solo las variables `PUBLIC_*` llegan al navegador, y son públicas por diseño. Si pegas una llave por error en un commit, avisa de inmediato: hay que cambiarla, no basta con borrarla.

## 5. Reglas del proyecto que se rompen fácil

- **Todo en español:** textos de la página, comentarios y mensajes de commit.
- **La tienda es de Guatemala:** quetzales (Q) y WhatsApp con +502.
- **Capas:** `pages → features → shared → data → core`. Solo se depende hacia abajo y los módulos de `features/` no se importan entre sí (lo revisa una prueba).
- **Nada del navegador en el primer render** (`localStorage`, fecha, `matchMedia`): va en `useEffect`.
- **Animaciones al desplazarse:** escribe `animation-name`, `animation-timeline`, etc. por separado, **nunca el atajo `animation:`**. Al compilar, el atajo se rompe y la animación deja de verse (solo en la página publicada).
- **Áreas táctiles de 44 px** y revisión en celular (390 px) y en computadora.
- **Diseño:** colores y medidas de `src/styles/foundation/tokens.css`; reglas visuales en [DESIGN.md](../DESIGN.md).

## 6. Problemas comunes (Windows)

| Problema | Solución |
| -------- | -------- |
| PowerShell: «la ejecución de scripts está deshabilitada» | Usa `npm.cmd run dev`, o una sola vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |
| El puerto 4321 está ocupado | `npm run dev -- --port 4322` |
| Cambié `.env` y no se nota | Detén `npm run dev` y vuelve a correrlo. |
| `npm install` falla | Revisa que Node sea 22.12 o más nuevo. |
| El panel me regresa al inicio de sesión | En demostración entra con cualquier correo; con datos reales necesitas una cuenta de administradora. |
| `npm run verify` falla por formato | `npm run format` y vuelve a correr. |

## 7. Respaldo y volver a lo de fábrica

**Respaldo** (lo hace el encargado, porque usa la cuenta de la dueña):

```bash
RESPALDO_CORREO=correo-de-la-duena RESPALDO_CLAVE=... npm run respaldo
```

En PowerShell: `$env:RESPALDO_CORREO='...'; $env:RESPALDO_CLAVE='...'; npm run respaldo`. Guarda en `../respaldos/AAAA-MM-DD_HHMM` (fuera del repositorio): los datos de Supabase (con los productos ocultos), todas las fotos y videos de Cloudinary con su huella y una copia del código. Su `LEEME.md` explica el contenido. Haz uno **antes de cada cambio grande** y antes de restaurar nada.

**Volver los textos y el diseño a como salen de fábrica** (sin tocar productos ni fotos):

- [TEXTOS-POR-DEFECTO.md](TEXTOS-POR-DEFECTO.md): todos los textos de la página, los editables y los fijos.
- [`supabase/utilidades/restaurar-textos-de-fabrica.sql`](../supabase/utilidades/restaurar-textos-de-fabrica.sql): lo restaura de una vez, pegado en el SQL Editor de Supabase. Está probado con pruebas automáticas (`npm test`).

## 8. Más documentación

- [CONTRIBUTING.md](../CONTRIBUTING.md): ramas, commits y pull requests.
- [TEXTOS-POR-DEFECTO.md](TEXTOS-POR-DEFECTO.md): los textos y el diseño de fábrica.
- [ARQUITECTURA.md](ARQUITECTURA.md): capas, carpetas, datos, fotos y seguridad.
- [CONEXION.md](CONEXION.md): crear tu propio proyecto de Supabase y Cloudinary.
- [DESIGN.md](../DESIGN.md) y [PRODUCT.md](../PRODUCT.md): el sistema visual y para quién es la tienda.
