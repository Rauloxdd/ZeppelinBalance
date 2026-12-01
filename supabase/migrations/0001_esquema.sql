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