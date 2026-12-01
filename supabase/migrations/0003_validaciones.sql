-- Validaciones que la base impone sin importar qué cliente escriba.
create function public.validar_movimiento() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.cuenta; o public.objetivo;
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
  return new;
end $$;

create trigger validar_movimiento before insert or update on public.movimiento
  for each row execute function public.validar_movimiento();

-- No se puede pasar a privada una cuenta con plata de objetivos conjuntos, ni cambiarle el dueño.
create function public.validar_cuenta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.dueno <> old.dueno then
    raise exception 'No se puede cambiar el dueño de una cuenta';
  end if;
  if new.privada and not old.privada and exists (
    select 1 from public.movimiento m join public.objetivo o on o.id = m.objetivo_id
    where m.cuenta_id = new.id and o.tipo = 'conjunto'
  ) then
    raise exception 'Esta cuenta tiene plata de objetivos conjuntos: no puede ser privada';
  end if;
  return new;
end $$;

create trigger validar_cuenta before update on public.cuenta
  for each row execute function public.validar_cuenta();

-- El tipo y el dueño de un objetivo no cambian.
create function public.validar_objetivo() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.tipo <> old.tipo or new.dueno is distinct from old.dueno then
    raise exception 'No se puede cambiar el tipo ni el dueño de un objetivo';
  end if;
  return new;
end $$;

create trigger validar_objetivo before update on public.objetivo
  for each row execute function public.validar_objetivo();