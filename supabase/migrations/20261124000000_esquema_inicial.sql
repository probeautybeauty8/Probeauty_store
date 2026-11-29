-- =============================================================================
--  PRO BEAUTY · Esquema inicial (Supabase · PostgreSQL 15+)
--
--  Cómo aplicarlo (una de dos):
--    · Supabase → SQL Editor → New query → pega TODO este archivo → Run.
--    · Con la CLI: npx supabase link --project-ref <ref> && npx supabase db push
--
--  Se puede volver a ejecutar sin perder datos: crea lo que falte y reemplaza
--  funciones y políticas.
--
--  Reglas de acceso:
--    · La tienda (visitantes) solo lee por la función storefront(): productos
--      publicados, categorías visibles, marca y secciones. No ve las tablas.
--    · El panel escribe en las tablas; las políticas solo dejan pasar a las
--      administradoras (correos de private.admins con el correo confirmado).
--    · El API Secret de Cloudinary vive en Supabase Vault y nunca sale de la base.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- -----------------------------------------------------------------------------
--  Administradoras del panel
-- -----------------------------------------------------------------------------
-- Correos con acceso al panel. Se agregan a mano (ver docs/CONEXION.md):
--   insert into private.admins (email) values ('correo@ejemplo.com');
create table if not exists private.admins (
  email      text primary key check (email = lower(btrim(email)) and email like '%@%'),
  created_at timestamptz not null default now()
);

-- Cloudinary: datos públicos de la cuenta. El API Secret va en Vault con el
-- nombre «cloudinary_api_secret».
create table if not exists private.cloudinary (
  id         int primary key default 1 check (id = 1),
  cloud_name text not null,
  api_key    text not null,
  folder     text not null default 'probeauty' check (folder ~ '^[a-z0-9_-]+$'),
  updated_at timestamptz not null default now()
);

revoke all on all tables in schema private from public, anon, authenticated;

-- -----------------------------------------------------------------------------
--  Tablas de la tienda
-- -----------------------------------------------------------------------------
-- Una sola fila: marca (logo y contactos) y secciones de la página.
-- Vacío = textos de fábrica (los completa la aplicación).
create table if not exists public.settings (
  id         int primary key default 1 check (id = 1),
  brand      jsonb not null default '{}'::jsonb check (jsonb_typeof(brand) = 'object'),
  site       jsonb not null default '{}'::jsonb check (jsonb_typeof(site) = 'object'),
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (btrim(name) <> ''),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  image       text not null default '',
  visible     boolean not null default true,
  sort        int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Solo el nombre es obligatorio; lo demás es opcional (igual que en el panel).
create table if not exists public.products (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (btrim(name) <> ''),
  brand            text not null default '',
  category_id      uuid references public.categories (id) on delete set null,
  description      text not null default '',
  price            numeric(10, 2) check (price is null or price >= 0),
  compare_at_price numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  shades           jsonb not null default '[]'::jsonb check (jsonb_typeof(shades) = 'array'),
  size             text not null default '',
  finish           text not null default '',
  skin_type        text not null default '',
  benefits         text not null default '',
  how_to_use       text not null default '',
  show_quantity    boolean not null default false,
  stock            int check (stock is null or stock >= 0),
  images           text[] not null default '{}' check (cardinality(images) <= 5),
  is_new           boolean not null default false,
  is_featured      boolean not null default false,
  published        boolean not null default true,
  sort             int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_published_idx on public.products (published, created_at desc);

-- -----------------------------------------------------------------------------
--  updated_at automático
-- -----------------------------------------------------------------------------
create or replace function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists touch_updated_at on public.settings;
create trigger touch_updated_at before update on public.settings
  for each row execute function private.touch_updated_at();

drop trigger if exists touch_updated_at on public.categories;
create trigger touch_updated_at before update on public.categories
  for each row execute function private.touch_updated_at();

drop trigger if exists touch_updated_at on public.products;
create trigger touch_updated_at before update on public.products
  for each row execute function private.touch_updated_at();

-- -----------------------------------------------------------------------------
--  ¿Quién es administradora?
-- -----------------------------------------------------------------------------
-- La usa el panel al entrar y las políticas de cada tabla.
create or replace function public.soy_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from auth.users u
    join private.admins a on a.email = lower(u.email)
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
  );
$$;

create or replace function private.require_admin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.soy_admin() then
    raise exception 'Tu cuenta no tiene permiso para hacer cambios.' using errcode = '42501';
  end if;
end $$;

-- -----------------------------------------------------------------------------
--  Permisos (RLS): las tablas son solo del panel
-- -----------------------------------------------------------------------------
alter table public.settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;

drop policy if exists "Administradoras" on public.settings;
create policy "Administradoras" on public.settings for all to authenticated
  using ((select public.soy_admin())) with check ((select public.soy_admin()));

drop policy if exists "Administradoras" on public.categories;
create policy "Administradoras" on public.categories for all to authenticated
  using ((select public.soy_admin())) with check ((select public.soy_admin()));

drop policy if exists "Administradoras" on public.products;
create policy "Administradoras" on public.products for all to authenticated
  using ((select public.soy_admin())) with check ((select public.soy_admin()));

-- Los visitantes no tocan las tablas (leen por storefront()). El panel lee y escribe
-- (las políticas deciden quién); la fila de settings la crea esta migración, así que
-- el panel solo la actualiza. Nadie vacía tablas por la API.
revoke all on public.settings, public.categories, public.products from anon, authenticated;
grant select, insert, update, delete on public.categories, public.products to authenticated;
grant select, update on public.settings to authenticated;

-- -----------------------------------------------------------------------------
--  Tienda: todo lo publicado en una sola llamada
-- -----------------------------------------------------------------------------
-- La cantidad disponible solo viaja si la dueña decidió mostrarla.
create or replace function public.storefront() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'brand', coalesce((select s.brand from public.settings s where s.id = 1), '{}'::jsonb),
    'site', coalesce((select s.site from public.settings s where s.id = 1), '{}'::jsonb),
    'categories', coalesce((
      select jsonb_agg(to_jsonb(c) order by c.sort, c.name)
      from public.categories c
      where c.visible
    ), '[]'::jsonb),
    'products', coalesce((
      select jsonb_agg(
        to_jsonb(p) || jsonb_build_object('stock', case when p.show_quantity then p.stock end)
        order by p.created_at desc
      )
      from public.products p
      where p.published
    ), '[]'::jsonb)
  );
$$;

-- -----------------------------------------------------------------------------
--  Panel: ordenar categorías
-- -----------------------------------------------------------------------------
create or replace function public.reorder_categories(p_ids uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  update public.categories c
     set sort = array_position(p_ids, c.id) - 1
   where c.id = any (p_ids);
end $$;

-- -----------------------------------------------------------------------------
--  Cloudinary: firma de subidas
-- -----------------------------------------------------------------------------
-- Recibe la subcarpeta (productos, categorias, sitio, logo) y, si el navegador no
-- pudo convertir la foto, pide a Cloudinary guardarla en WebP y achicarla. Solo se
-- firman esos parámetros; el secreto nunca sale de la base de datos.
create or replace function public.cloudinary_signature(p_params jsonb default '{}'::jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  cfg      private.cloudinary%rowtype;
  v_secret text;
  v_sub    text := btrim(coalesce(p_params ->> 'folder', ''), ' /');
  v_folder text;
  v_ts     bigint := floor(extract(epoch from clock_timestamp()))::bigint;
  params   jsonb;
  to_sign  text;
begin
  perform private.require_admin();

  select * into cfg from private.cloudinary where id = 1;
  begin
    select ds.decrypted_secret into v_secret
      from vault.decrypted_secrets ds
     where ds.name = 'cloudinary_api_secret'
     order by ds.created_at desc
     limit 1;
  exception when undefined_table or invalid_schema_name then
    v_secret := null;
  end;
  if cfg.id is null or btrim(cfg.cloud_name) = '' or btrim(cfg.api_key) = '' or coalesce(btrim(v_secret), '') = '' then
    raise exception 'Cloudinary no está configurado: revisa docs/CONEXION.md.';
  end if;

  if v_sub = '' or v_sub = cfg.folder then
    v_folder := cfg.folder;
  elsif v_sub ~ '^[a-z0-9_-]+(/[a-z0-9_-]+)*$' then
    v_folder := case when v_sub like cfg.folder || '/%' then v_sub else cfg.folder || '/' || v_sub end;
  else
    raise exception 'Carpeta no permitida.';
  end if;

  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into params
    from jsonb_each_text(coalesce(p_params, '{}'::jsonb)) e
   where (e.key = 'format' and e.value = 'webp')
      or (e.key = 'transformation' and e.value ~ '^c_limit,w_[0-9]{2,4},h_[0-9]{2,4}$');
  params := params || jsonb_build_object('folder', v_folder, 'timestamp', v_ts::text);

  -- Cloudinary firma «clave=valor» en orden alfabético, unidos con «&», más el secreto (SHA-1).
  select string_agg(e.key || '=' || e.value, '&' order by e.key) into to_sign
    from jsonb_each_text(params) e;

  return jsonb_build_object(
    'signature', encode(extensions.digest(to_sign || btrim(v_secret), 'sha1'), 'hex'),
    'timestamp', v_ts,
    'apiKey', cfg.api_key,
    'cloudName', cfg.cloud_name,
    'params', params
  );
end $$;

-- -----------------------------------------------------------------------------
--  Quién puede llamar cada función
-- -----------------------------------------------------------------------------
revoke all on all functions in schema private from public, anon, authenticated;

revoke all on function public.storefront() from public;
grant execute on function public.storefront() to anon, authenticated;

revoke all on function public.soy_admin() from public;
grant execute on function public.soy_admin() to anon, authenticated;

revoke all on function public.reorder_categories(uuid[]) from public, anon;
grant execute on function public.reorder_categories(uuid[]) to authenticated;

revoke all on function public.cloudinary_signature(jsonb) from public, anon;
grant execute on function public.cloudinary_signature(jsonb) to authenticated;
