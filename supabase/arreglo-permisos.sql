-- ZeppelinBalance: arreglo de permisos. Pegar en Supabase > SQL Editor > Run (una sola vez).

-- Permisos explícitos. En Supabase alojado las tablas nuevas pueden NO quedar expuestas a la API
-- (la app entraba pero no podía leer nada). RLS sigue decidiendo qué filas ve cada uno.
grant usage on schema public to authenticated;

revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;

grant select on public.perfil to authenticated;
grant update (nombre) on public.perfil to authenticated;
grant select, insert, update, delete on public.cuenta, public.movimiento, public.gasto, public.pago_saldo to authenticated;
grant select, insert, update on public.objetivo, public.categoria to authenticated;

grant execute on function public.es_miembro() to authenticated;