# Conectar Supabase y Cloudinary

Mientras no se conecte nada, Pro Beauty funciona en **modo demostración**: todo se guarda en el navegador de quien lo usa. Para la tienda real hacen falta:

- **Supabase** (gratis para empezar): productos, categorías, configuración y el inicio de sesión de la dueña.
- **Cloudinary** (gratis para empezar): fotos y videos.

Lo que se carga en modo demostración no pasa a Supabase: al conectar, la tienda empieza vacía y la dueña carga sus productos reales desde el panel.

---

## 1. Supabase

### 1.1 Crear el proyecto

1. En [supabase.com](https://supabase.com) crea un proyecto nuevo (la región más cercana a Guatemala es la de EE. UU. este).
2. Guarda la contraseña de la base de datos en un lugar seguro (no se usa en la página).

### 1.2 Crear las tablas y las reglas

Con la CLI de Supabase (viene en las dependencias del proyecto). Necesita un token personal de la cuenta (supabase.com → tu avatar → **Account preferences → Access Tokens**) en la variable `SUPABASE_ACCESS_TOKEN`; nunca lo guardes en el proyecto.

```bash
npx supabase link --project-ref <ref-del-proyecto>   # una sola vez por computadora
npm run db:push                                     # aplica las migraciones que falten
npm run db:status                                   # compara las migraciones locales con las de la base
```

Supabase guarda qué migraciones ya se aplicaron, así que `db:push` solo corre las nuevas. Cada migración también se puede volver a ejecutar sin perder datos.

Sin la CLI: **SQL Editor → New query**, pega cada archivo de `supabase/migrations/` en orden y presiona **Run**.

> `supabase/config.jsonc` es solo para una base local de pruebas. **No uses `supabase config push`**: subiría esa configuración local (por ejemplo, volvería a abrir el registro público).

### 1.3 Crear la cuenta de la dueña

1. **Authentication → Users → Add user → Create new user**: escribe su correo y una contraseña segura, y marca **Auto Confirm User**.
2. En **SQL Editor**, dale acceso al panel (el correo va en minúsculas):

```sql
insert into private.admins (email) values ('correo-de-la-duena@ejemplo.com');
```

Solo entran al panel los correos de esa lista con el correo confirmado. Para quitar el acceso: `delete from private.admins where email = '…';`.

### 1.4 Cerrar el registro público

**Authentication → Sign In / Providers → User Signups**: apaga **Allow new users to sign up**. Así nadie puede crearse una cuenta desde afuera (y aunque lo hiciera, no estaría en la lista de administradoras).

### 1.5 Variables de la página

1. **Project Settings → API Keys**: copia la **Project URL** y la **publishable key** (`sb_publishable_…`).
2. Copia `.env.example` como `.env` y llénalo:

```bash
PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Estas dos son públicas por diseño (viajan al navegador); la seguridad la dan las reglas del paso 1.2. **Nunca** pongas en `.env` la secret key (`sb_secret_…`).

3. Reinicia `npm run dev`. El aviso «Modo demostración» desaparece del pie y del panel.

---

## 2. Cloudinary

### 2.1 Crear una llave para la tienda

1. En [cloudinary.com](https://cloudinary.com), anota tu **Cloud name** (aparece en el inicio de la consola).
2. **Settings → API Keys → Generate New API Key**. Ponle un nombre como `probeauty-tienda` y anota su **API Key** y su **API Secret**.

### 2.2 Guardar el API Secret en Supabase Vault

El secreto se guarda cifrado dentro de Supabase y nunca llega a la página. Lo más seguro es hacerlo desde el panel de Supabase:

- **Integrations → Vault → Add new secret**. Nombre: `cloudinary_api_secret`. Valor: el API Secret.

O desde **SQL Editor** (después borra esa consulta del historial, porque el secreto queda escrito ahí):

```sql
select vault.create_secret('<API_SECRET>', 'cloudinary_api_secret');
```

### 2.3 Guardar el nombre de la nube y la API Key

Estos dos datos no son secretos (la API Key viaja con cada subida). En **SQL Editor**:

```sql
insert into private.cloudinary (cloud_name, api_key, folder)
values ('<cloud-name>', '<api-key>', 'probeauty')
on conflict (id) do update
  set cloud_name = excluded.cloud_name, api_key = excluded.api_key, folder = excluded.folder, updated_at = now();
```

Las fotos se guardan en `probeauty/productos`, `probeauty/categorias`, `probeauty/sitio` y `probeauty/logo`.

### 2.4 Probar

1. `npm run dev` → `http://localhost:4321/login` → entra con la cuenta de la dueña.
2. **Productos → Nuevo producto → Fotos**: sube una foto. Se ve su barra de progreso y queda como portada; si algo falla, el panel muestra el motivo.
3. En la consola de Cloudinary, la foto aparece en la carpeta `probeauty/productos`, en WebP.

Para cambiar la llave más adelante: genera otra en Cloudinary, actualiza el secreto en Vault (o `select vault.update_secret(id, '<nuevo>')` con el `id` de `vault.secrets`) y la API Key con el `insert … on conflict` de arriba.

---

## 3. Publicar la página

`npm run build` genera la carpeta `dist/`: archivos estáticos que se pueden publicar en Cloudflare, Netlify, Vercel o cualquier servicio de páginas estáticas.

### 3.1 Cloudflare Workers (lo que usa esta tienda)

`wrangler.jsonc` publica `dist/` como sitio estático en Workers (sin servidor): `/login` sirve `login.html`, `/admin` sirve `admin.html` y lo que no existe recibe `404.html`. `public/_headers` se aplica igual.

1. Ten el `.env` con las dos variables `PUBLIC_SUPABASE_*` (se meten en la página al compilar).
2. Usa la cuenta de Cloudflare **de la tienda**: `npx wrangler login`, o define `CLOUDFLARE_API_TOKEN` (permiso «Workers Scripts: Edit») y `CLOUDFLARE_ACCOUNT_ID`.
3. `npm run deploy` compila y publica. Queda en `https://probeauty.<subdominio>.workers.dev`.
4. Sigue con el paso 4 de la lista de abajo (Site URL y Redirect URLs en Supabase).

### 3.2 Otro servicio

1. Configura las dos variables `PUBLIC_SUPABASE_*` en el servicio, como variables de compilación.
2. Comando de compilación: `npm run build`. Carpeta de salida: `dist`.
3. `public/_headers` (cabeceras de seguridad y caché) lo leen Cloudflare y Netlify. En Vercel habría que pasarlas a `vercel.json`.
4. Ya publicada, en Supabase: **Authentication → URL Configuration**:
   - **Site URL**: la dirección de la tienda (por ejemplo, `https://probeauty.gt`).
   - **Redirect URLs**: `https://probeauty.gt/**` y `http://localhost:4321/**`.

---

## 4. Si algo falla

| Mensaje                                                        | Qué pasa y cómo se arregla                                                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| «La base de datos no está lista: aplica las migraciones…»      | Falta el paso 1.2.                                                                                             |
| «El correo o la contraseña no coinciden.»                      | Revisa el usuario en Authentication → Users.                                                                   |
| «Esta cuenta no tiene acceso al panel.»                        | El correo no está en `private.admins` (paso 1.3) o no está confirmado.                                         |
| «Tu cuenta no tiene permiso para hacer cambios.»               | La sesión ya no es de una administradora: cierra sesión y vuelve a entrar.                                     |
| «Cloudinary no está configurado: revisa docs/CONEXION.md.»     | Falta el secreto en Vault (2.2) o la fila de `private.cloudinary` (2.3).                                       |
| «Carpeta no permitida.»                                        | Una subida pidió una carpeta fuera de `probeauty/`. No debería pasar desde el panel.                           |
| Una foto o un video no carga y la consola dice «Content Security Policy» | La página intenta cargar algo de un dominio nuevo: agrégalo en `public/_headers`.                     |
