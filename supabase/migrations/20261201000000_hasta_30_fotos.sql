-- =============================================================================
--  Hasta 30 fotos por producto (antes 5)
-- =============================================================================
-- Solo se relaja la regla: no cambia ningún dato. Los productos que ya existen tienen 5 o menos, así que
-- todos cumplen la regla nueva. Se puede volver a correr.

alter table public.products drop constraint if exists products_images_check;
alter table public.products add constraint products_images_check check (cardinality(images) <= 30);
