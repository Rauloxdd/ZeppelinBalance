-- ZeppelinBalance: finanzas personales privadas (sueldo y descuentos fijos). Pegar en Supabase > SQL Editor > Run (una sola vez). Es seguro: solo agrega tablas nuevas.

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