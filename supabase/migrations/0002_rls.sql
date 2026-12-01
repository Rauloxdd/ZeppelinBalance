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