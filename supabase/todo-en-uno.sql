-- ZeppelinBalance: base completa. Pegar TODO esto en Supabase > SQL Editor > Run (una sola vez, en un proyecto nuevo).

-- ===== 0001_esquema.sql =====
-- Esquema base. Montos en guaraníes: bigint, sin decimales.
create table public.perfil (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  orden smallint not null unique check (orden in (1, 2))
);

create table public.cuenta (
  id uuid primary key default gen_random_uuid(),
  dueno uuid not null default auth.uid() references public.perfil (id),
  nombre text not null,
  banco text not null,
  privada boolean not null default false,
  creado_por uuid not null default auth.uid() references public.perfil (id)
);

create table public.objetivo (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('conjunto', 'personal')),
  dueno uuid references public.perfil (id),
  nombre text not null,
  monto_meta bigint not null check (monto_meta > 0),
  fecha_meta date,
  archivado boolean not null default false,
  creado_por uuid not null default auth.uid() references public.perfil (id),
  check ((tipo = 'personal') = (dueno is not null))
);

create table public.movimiento (
  id uuid primary key default gen_random_uuid(),
  fecha date not null default current_date,
  tipo text not null check (tipo in ('aporte', 'retiro', 'ajuste', 'asignacion')),
  monto bigint not null,
  persona uuid not null references public.perfil (id),
  objetivo_id uuid references public.objetivo (id),
  cuenta_id uuid not null references public.cuenta (id),
  creado_por uuid not null default auth.uid() references public.perfil (id)
);

create table public.categoria (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  pct_persona1 smallint not null default 50 check (pct_persona1 between 0 and 100),
  archivada boolean not null default false,
  creado_por uuid default auth.uid()
);

create table public.gasto (
  id uuid primary key default gen_random_uuid(),
  fecha date not null default current_date,
  monto bigint not null check (monto > 0),
  categoria_id uuid not null references public.categoria (id),
  pago uuid not null references public.perfil (id),
  pct_persona1 smallint not null check (pct_persona1 between 0 and 100),
  descripcion text,
  creado_por uuid not null default auth.uid() references public.perfil (id)
);

create table public.pago_saldo (
  id uuid primary key default gen_random_uuid(),
  fecha date not null default current_date,
  de uuid not null references public.perfil (id),
  a uuid not null references public.perfil (id),
  monto bigint not null check (monto > 0),
  creado_por uuid not null default auth.uid() references public.perfil (id),
  check (de <> a)
);

-- Al crear un usuario en Auth se crea su perfil. Solo caben dos personas.
create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare cantidad int;
begin
  select count(*) into cantidad from public.perfil;
  if cantidad >= 2 then
    raise exception 'Esta app es solo para dos personas';
  end if;
  insert into public.perfil (id, nombre, orden)
  values (new.id, split_part(new.email, '@', 1), cantidad + 1);
  return new;
end $$;

create trigger al_crear_usuario after insert on auth.users
  for each row execute function public.crear_perfil();

-- ===== 0002_rls.sql =====
-- Privacidad: RLS en todas las tablas. Todo exige ser uno de los dos miembros.
create function public.es_miembro() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfil where id = auth.uid());
$$;

alter table public.perfil enable row level security;
alter table public.cuenta enable row level security;
alter table public.objetivo enable row level security;
alter table public.movimiento enable row level security;
alter table public.categoria enable row level security;
alter table public.gasto enable row level security;
alter table public.pago_saldo enable row level security;

-- perfil: los dos se ven; cada uno cambia solo su nombre.
create policy perfil_select on public.perfil for select using (public.es_miembro());
create policy perfil_update on public.perfil for update
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.perfil from authenticated, anon;
grant update (nombre) on public.perfil to authenticated;

-- cuenta
create policy cuenta_select on public.cuenta for select
  using (public.es_miembro() and (not privada or dueno = auth.uid()));
create policy cuenta_insert on public.cuenta for insert
  with check (public.es_miembro() and dueno = auth.uid() and creado_por = auth.uid());
create policy cuenta_update on public.cuenta for update
  using (public.es_miembro() and dueno = auth.uid())
  with check (public.es_miembro() and dueno = auth.uid());
create policy cuenta_delete on public.cuenta for delete
  using (public.es_miembro() and dueno = auth.uid());

-- objetivo (sin delete: se archiva)
create policy objetivo_select on public.objetivo for select
  using (public.es_miembro() and (tipo = 'conjunto' or dueno = auth.uid()));
create policy objetivo_insert on public.objetivo for insert
  with check (public.es_miembro() and creado_por = auth.uid() and (tipo = 'conjunto' or dueno = auth.uid()));
create policy objetivo_update on public.objetivo for update
  using (public.es_miembro() and (tipo = 'conjunto' or dueno = auth.uid()))
  with check (public.es_miembro() and (tipo = 'conjunto' or dueno = auth.uid()));

-- movimiento: visible si se ven su cuenta y su objetivo (las subconsultas respetan RLS).
create policy movimiento_select on public.movimiento for select
  using (
    public.es_miembro()
    and exists (select 1 from public.cuenta c where c.id = cuenta_id)
    and (objetivo_id is null or exists (select 1 from public.objetivo o where o.id = objetivo_id))
  );
create policy movimiento_insert on public.movimiento for insert
  with check (
    public.es_miembro() and creado_por = auth.uid()
    and exists (select 1 from public.cuenta c where c.id = cuenta_id)
    and (objetivo_id is null or exists (select 1 from public.objetivo o where o.id = objetivo_id))
  );
create policy movimiento_update on public.movimiento for update
  using (public.es_miembro() and creado_por = auth.uid())
  with check (
    public.es_miembro() and creado_por = auth.uid()
    and exists (select 1 from public.cuenta c where c.id = cuenta_id)
    and (objetivo_id is null or exists (select 1 from public.objetivo o where o.id = objetivo_id))
  );
create policy movimiento_delete on public.movimiento for delete
  using (public.es_miembro() and creado_por = auth.uid());

-- categoria (sin delete: se archiva)
create policy categoria_select on public.categoria for select using (public.es_miembro());
create policy categoria_insert on public.categoria for insert with check (public.es_miembro());
create policy categoria_update on public.categoria for update
  using (public.es_miembro()) with check (public.es_miembro());

-- gasto y pago_saldo
create policy gasto_select on public.gasto for select using (public.es_miembro());
create policy gasto_insert on public.gasto for insert
  with check (public.es_miembro() and creado_por = auth.uid());
create policy gasto_update on public.gasto for update
  using (public.es_miembro() and creado_por = auth.uid())
  with check (public.es_miembro() and creado_por = auth.uid());
create policy gasto_delete on public.gasto for delete
  using (public.es_miembro() and creado_por = auth.uid());

create policy pago_select on public.pago_saldo for select using (public.es_miembro());
create policy pago_insert on public.pago_saldo for insert
  with check (public.es_miembro() and creado_por = auth.uid());
create policy pago_update on public.pago_saldo for update
  using (public.es_miembro() and creado_por = auth.uid())
  with check (public.es_miembro() and creado_por = auth.uid());
create policy pago_delete on public.pago_saldo for delete
  using (public.es_miembro() and creado_por = auth.uid());

-- ===== 0003_validaciones.sql =====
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

-- ===== 0004_sin_asignar.sql =====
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

-- ===== 0005_permisos.sql =====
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

-- ===== 0006_perfil_avatar_color.sql =====
-- Perfil: avatar (emoji) y color propios.
alter table public.perfil
  add column avatar text not null default '🙂' check (char_length(avatar) between 1 and 8),
  add column color text not null default '#7C5CFF' check (color ~ '^#[0-9A-Fa-f]{6}$');

grant update (nombre, avatar, color) on public.perfil to authenticated;

-- ===== 0007_perfil_tema.sql =====
-- Perfil: tema visual elegido por cada persona.
alter table public.perfil
  add column tema text not null default 'masculino' check (tema in ('femenino', 'masculino'));

grant update (nombre, avatar, color, tema) on public.perfil to authenticated;

-- ===== 0008_finanzas_personales.sql =====
-- Finanzas personales: PRIVADAS. Solo su dueño las ve y las edita (ni el otro miembro).
create table public.sueldo (
  persona uuid primary key default auth.uid() references public.perfil (id) on delete cascade,
  monto bigint not null check (monto >= 0),
  cuenta_id uuid references public.cuenta (id) on delete set null,
  dia_cobro smallint check (dia_cobro between 1 and 31),
  actualizado timestamptz not null default now()
);

create table public.descuento_fijo (
  id uuid primary key default gen_random_uuid(),
  persona uuid not null default auth.uid() references public.perfil (id) on delete cascade,
  nombre text not null,
  tipo text not null check (tipo in ('monto', 'porcentaje')),
  valor bigint not null check (valor > 0),
  check (tipo = 'monto' or valor <= 100)
);

alter table public.sueldo enable row level security;
alter table public.descuento_fijo enable row level security;

create policy sueldo_dueno on public.sueldo for all
  using (public.es_miembro() and persona = auth.uid())
  with check (public.es_miembro() and persona = auth.uid());
create policy descuento_dueno on public.descuento_fijo for all
  using (public.es_miembro() and persona = auth.uid())
  with check (public.es_miembro() and persona = auth.uid());

grant select, insert, update, delete on public.sueldo, public.descuento_fijo to authenticated;

-- La cuenta donde se acredita el sueldo tiene que ser del mismo dueño.
create function public.validar_sueldo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.cuenta_id is not null and not exists (
    select 1 from public.cuenta c where c.id = new.cuenta_id and c.dueno = new.persona
  ) then
    raise exception 'La cuenta del sueldo tiene que ser tuya';
  end if;
  new.actualizado := now();
  return new;
end $$;

create trigger validar_sueldo before insert or update on public.sueldo
  for each row execute function public.validar_sueldo();

-- ===== seed.sql (categorías de arranque) =====
insert into public.categoria (nombre, pct_persona1) values
  ('Alquiler', 50), ('Expensas', 50), ('Luz', 50), ('Agua', 50), ('Gas', 50),
  ('Internet/celular', 50), ('Súper', 50), ('Limpieza', 50), ('Mantenimiento', 50),
  ('Muebles/equipamiento', 50), ('Otros', 50);