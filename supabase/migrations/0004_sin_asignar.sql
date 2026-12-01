-- "Sin asignar" real de una cuenta, calculado con TODOS los movimientos (también los de objetivos
-- privados del dueño), sin exponer esas filas. Sirve para que la base rechace asignar de más
-- y para que el otro vea el número correcto.
create function public.calc_sin_asignar(p_cuenta uuid, p_excluir uuid default null) returns bigint
language sql stable security definer set search_path = '' as $$
  -- saldo de la cuenta - plata en objetivos = ajustes - asignaciones (aportes y retiros siempre tienen objetivo)
  select coalesce(sum(
    case when tipo = 'ajuste' then monto
         when tipo = 'asignacion' then -monto
         else 0 end), 0)
  from public.movimiento
  where cuenta_id = p_cuenta and id is distinct from p_excluir;
$$;
revoke execute on function public.calc_sin_asignar(uuid, uuid) from public, anon, authenticated;

-- Para la app: solo cuentas que el usuario puede ver.
create function public.sin_asignar(p_cuenta uuid) returns bigint
language sql stable security definer set search_path = '' as $$
  select case when public.es_miembro() and exists (
      select 1 from public.cuenta c where c.id = p_cuenta and (not c.privada or c.dueno = auth.uid()))
    then public.calc_sin_asignar(p_cuenta) end;
$$;
revoke execute on function public.sin_asignar(uuid) from public, anon;
grant execute on function public.sin_asignar(uuid) to authenticated;

create function public.sin_asignar_todas() returns table (cuenta_id uuid, monto bigint)
language sql stable security definer set search_path = '' as $$
  select c.id, public.calc_sin_asignar(c.id)
  from public.cuenta c
  where public.es_miembro() and (not c.privada or c.dueno = auth.uid());
$$;
revoke execute on function public.sin_asignar_todas() from public, anon;
grant execute on function public.sin_asignar_todas() to authenticated;

-- Validaciones nuevas en movimiento: asignar no más de lo sin asignar; retirar no más de lo que el
-- objetivo tiene en esa cuenta.
create or replace function public.validar_movimiento() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.cuenta; o public.objetivo; en_cuenta bigint;
begin
  select * into c from public.cuenta where id = new.cuenta_id;
  if new.tipo = 'ajuste' then
    if new.objetivo_id is not null or new.monto = 0 then
      raise exception 'Un ajuste no lleva objetivo y su monto no puede ser 0';
    end if;
    return new;
  end if;
  if new.objetivo_id is null or new.monto <= 0 then
    raise exception 'Aporte, retiro y asignación requieren objetivo y monto positivo';
  end if;
  select * into o from public.objetivo where id = new.objetivo_id;
  if o.tipo = 'conjunto' and c.privada then
    raise exception 'La plata de un objetivo conjunto solo puede estar en cuentas visibles';
  end if;
  if o.tipo = 'personal' and c.dueno <> o.dueno then
    raise exception 'La plata de un objetivo personal solo puede estar en cuentas de su dueño';
  end if;
  if new.tipo = 'asignacion' and new.monto > public.calc_sin_asignar(new.cuenta_id, new.id) then
    raise exception 'La cuenta no tiene tanto sin asignar';
  end if;
  if new.tipo = 'retiro' then
    select coalesce(sum(case when tipo in ('aporte', 'asignacion') then monto when tipo = 'retiro' then -monto else 0 end), 0)
      into en_cuenta
      from public.movimiento
      where objetivo_id = new.objetivo_id and cuenta_id = new.cuenta_id and id is distinct from new.id;
    if new.monto > en_cuenta then
      raise exception 'El objetivo no tiene tanto en esa cuenta';
    end if;
  end if;
  return new;
end $$;