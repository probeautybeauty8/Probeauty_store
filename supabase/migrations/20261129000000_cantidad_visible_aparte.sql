-- =============================================================================
--  Cantidad: llevar la cuenta de las piezas y mostrarla en la tienda son dos opciones
-- =============================================================================
-- Antes «show_quantity» hacía las dos cosas: si la dueña no quería que se viera el
-- número, tampoco podía marcar «Agotado». Ahora cada producto tiene:
--   track_stock   → se anotan las piezas; con 0 se ve «Agotado» y la bolsa no deja
--                   pedir más de las que hay.
--   show_quantity → además, la tienda dice cuántas quedan («12 disponibles»,
--                   «¡Quedan 3!»). Solo cuenta si track_stock.
-- Se puede volver a correr sin cambiar nada.

alter table public.products add column if not exists track_stock boolean not null default false;

-- Los productos que ya llevaban la cuenta la conservan (y su «Agotado»); mostrar cuántas
-- quedan pasa a ser opcional y empieza apagado: ella lo enciende en cada producto.
-- (Solo toca las filas con la forma anterior: mostrar sin llevar la cuenta.)
update public.products
   set track_stock = true,
       show_quantity = false
 where show_quantity
   and not track_stock;

-- La tienda recibe las piezas si se lleva la cuenta, para que la bolsa no deje pedir más
-- de las que hay; la bandera show_quantity decide si el número se muestra.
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
        to_jsonb(p) || jsonb_build_object('stock', case when p.track_stock then p.stock end)
        order by p.created_at desc
      )
      from public.products p
      where p.published
    ), '[]'::jsonb)
  );
$$;
