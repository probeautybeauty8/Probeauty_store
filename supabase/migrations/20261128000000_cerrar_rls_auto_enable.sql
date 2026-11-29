-- =============================================================================
--  Pro Beauty · Cierra public.rls_auto_enable() a visitantes y cuentas
-- =============================================================================
-- Supabase crea esta función en los proyectos nuevos (activa RLS sola en cada
-- tabla nueva) y, por los privilegios por defecto del esquema public, cualquiera
-- podía llamarla por /rest/v1/rpc/rls_auto_enable. Solo la usa el disparador de
-- eventos de Supabase, que no necesita ese permiso. Se puede volver a ejecutar y
-- no falla si la función no existe.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
