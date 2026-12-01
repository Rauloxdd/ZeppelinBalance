begin;
select plan(30);

-- usuarios: A (persona 1) y B (persona 2)
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'a@test.com'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'b@test.com');

select is((select orden::int from public.perfil where id = 'aaaaaaaa-0000-0000-0000-000000000001'), 1, 'el primero es persona 1');
select is((select orden::int from public.perfil where id = 'bbbbbbbb-0000-0000-0000-000000000002'), 2, 'el segundo es persona 2');
select throws_ok(
  $$insert into auth.users (id, email) values ('cccccccc-0000-0000-0000-000000000003', 'c@test.com')$$,
  null, null, 'un tercer usuario es rechazado');

-- A carga datos
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-0000-0000-000000000001","role":"authenticated"}', true);

insert into public.cuenta (id, nombre, banco, privada) values
  ('a1111111-0000-0000-0000-000000000001', 'Privada A', 'Itaú', true),
  ('a1111111-0000-0000-0000-000000000002', 'Visible A', 'Ueno', false);
insert into public.objetivo (id, tipo, dueno, nombre, monto_meta) values
  ('b1111111-0000-0000-0000-000000000001', 'conjunto', null, 'Mudanza', 1000000),
  ('b1111111-0000-0000-0000-000000000002', 'personal', 'aaaaaaaa-0000-0000-0000-000000000001', 'Notebook A', 500000);
insert into public.movimiento (tipo, monto, persona, objetivo_id, cuenta_id) values
  ('aporte', 100000, 'aaaaaaaa-0000-0000-0000-000000000001', 'b1111111-0000-0000-0000-000000000001', 'a1111111-0000-0000-0000-000000000002'),
  ('aporte', 70000, 'aaaaaaaa-0000-0000-0000-000000000001', 'b1111111-0000-0000-0000-000000000002', 'a1111111-0000-0000-0000-000000000002'),
  ('ajuste', 5000, 'aaaaaaaa-0000-0000-0000-000000000001', null, 'a1111111-0000-0000-0000-000000000002'),
  ('asignacion', 5000, 'aaaaaaaa-0000-0000-0000-000000000001', 'b1111111-0000-0000-0000-000000000002', 'a1111111-0000-0000-0000-000000000002');
insert into public.gasto (id, monto, categoria_id, pago, pct_persona1)
  select 'd1111111-0000-0000-0000-000000000001', 90000, id, 'aaaaaaaa-0000-0000-0000-000000000001', 50 from public.categoria limit 1;

select throws_ok(
  $$insert into public.movimiento (tipo, monto, persona, objetivo_id, cuenta_id) values ('aporte', 1000, 'aaaaaaaa-0000-0000-0000-000000000001', 'b1111111-0000-0000-0000-000000000001', 'a1111111-0000-0000-0000-000000000001')$$,
  null, null, 'aporte a objetivo conjunto en cuenta privada se rechaza');
select throws_ok(
  $$update public.cuenta set privada = true where id = 'a1111111-0000-0000-0000-000000000002'$$,
  null, null, 'no se puede hacer privada una cuenta con plata de un objetivo conjunto');
select throws_ok(
  $$insert into public.movimiento (tipo, monto, persona, objetivo_id, cuenta_id) values ('ajuste', 1000, 'aaaaaaaa-0000-0000-0000-000000000001', 'b1111111-0000-0000-0000-000000000001', 'a1111111-0000-0000-0000-000000000002')$$,
  null, null, 'un ajuste no puede tener objetivo');
select throws_ok(
  $$insert into public.movimiento (tipo, monto, persona, objetivo_id, cuenta_id) values ('aporte', 0, 'aaaaaaaa-0000-0000-0000-000000000001', 'b1111111-0000-0000-0000-000000000001', 'a1111111-0000-0000-0000-000000000002')$$,
  null, null, 'un aporte requiere monto positivo');

-- finanzas personales: solo las ve su dueño
select lives_ok(
  $$insert into public.sueldo (monto, cuenta_id, dia_cobro) values (5000000, 'a1111111-0000-0000-0000-000000000002', 28)$$,
  'A puede cargar su sueldo en una cuenta suya');
select lives_ok(
  $$insert into public.descuento_fijo (nombre, tipo, valor) values ('IPS', 'porcentaje', 9), ('Seguro', 'monto', 150000)$$,
  'A puede cargar descuentos fijos');
select throws_ok(
  $$insert into public.descuento_fijo (nombre, tipo, valor) values ('Mal', 'porcentaje', 150)$$,
  '23514', null, 'un porcentaje no puede pasar de 100');
select is((select count(*)::int from public.sueldo), 1, 'A ve su sueldo');
-- B mira
select set_config('request.jwt.claims', '{"sub":"bbbbbbbb-0000-0000-0000-000000000002","role":"authenticated"}', true);

select is((select count(*)::int from public.cuenta where nombre = 'Privada A'), 0, 'B no ve la cuenta privada de A');
select is((select count(*)::int from public.cuenta where nombre = 'Visible A'), 1, 'B ve la cuenta visible de A');
select is((select count(*)::int from public.objetivo where nombre = 'Notebook A'), 0, 'B no ve el objetivo personal de A');
select is((select count(*)::int from public.movimiento where cuenta_id = 'a1111111-0000-0000-0000-000000000002'), 2,
  'B ve solo lo conjunto y lo sin asignar de la cuenta visible, no el aporte al objetivo personal');
select is(public.sin_asignar('a1111111-0000-0000-0000-000000000002'), 0::bigint,
  'lo sin asignar que ve B descuenta lo que A asignó a su objetivo personal');
select throws_ok(
  $$insert into public.movimiento (tipo, monto, persona, objetivo_id, cuenta_id) values ('asignacion', 1000, 'bbbbbbbb-0000-0000-0000-000000000002', 'b1111111-0000-0000-0000-000000000001', 'a1111111-0000-0000-0000-000000000002')$$,
  null, null, 'B no puede asignar plata que A ya asignó a su objetivo privado');
select throws_ok(
  $$insert into public.movimiento (tipo, monto, persona, objetivo_id, cuenta_id) values ('retiro', 100001, 'bbbbbbbb-0000-0000-0000-000000000002', 'b1111111-0000-0000-0000-000000000001', 'a1111111-0000-0000-0000-000000000002')$$,
  null, null, 'no se puede retirar de una cuenta más de lo que el objetivo tiene en ella');
select is((select count(*)::int from public.sueldo), 0, 'B no ve el sueldo de A');
select is((select count(*)::int from public.descuento_fijo), 0, 'B no ve los descuentos de A');
-- B intenta borrar el gasto de A y editar su objetivo personal (no debe afectar nada)
delete from public.gasto where id = 'd1111111-0000-0000-0000-000000000001';
update public.objetivo set nombre = 'hackeado' where id = 'b1111111-0000-0000-0000-000000000002';

select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-0000-0000-000000000001","role":"authenticated"}', true);
select is((select count(*)::int from public.gasto where id = 'd1111111-0000-0000-0000-000000000001'), 1,
  'B no pudo borrar un gasto creado por A');
select is((select nombre from public.objetivo where id = 'b1111111-0000-0000-0000-000000000002'), 'Notebook A',
  'B no pudo editar el objetivo personal de A');
select lives_ok(
  $$update public.perfil set nombre = 'Raulo', avatar = '🚀', color = '#22AACC' where id = 'aaaaaaaa-0000-0000-0000-000000000001'$$,
  'cada uno puede cambiar su nombre, avatar y color');
select throws_ok(
  $$update public.perfil set color = 'rojo' where id = 'aaaaaaaa-0000-0000-0000-000000000001'$$,
  '23514', null, 'el color tiene que ser #RRGGBB');
select lives_ok(
  $$update public.perfil set tema = 'femenino' where id = 'aaaaaaaa-0000-0000-0000-000000000001'$$,
  'cada uno puede elegir su tema');
select throws_ok(
  $$update public.perfil set tema = 'otro' where id = 'aaaaaaaa-0000-0000-0000-000000000001'$$,
  '23514', null, 'el tema es femenino o masculino');
-- anónimo: sin privilegios sobre las tablas
set local role anon;
select set_config('request.jwt.claims', '', true);
select throws_ok($$select count(*) from public.cuenta$$, '42501', null, 'un anónimo no puede leer las tablas');

reset role;
select ok(not has_table_privilege('anon', 'public.cuenta', 'SELECT'), 'anon no tiene SELECT en cuenta');
select ok(not has_table_privilege('authenticated', 'public.perfil', 'INSERT'), 'authenticated no puede insertar perfiles');
select ok(has_table_privilege('authenticated', 'public.movimiento', 'INSERT') and has_column_privilege('authenticated', 'public.perfil', 'nombre', 'UPDATE'),
  'authenticated tiene los privilegios explícitos que necesita');
select * from finish();
rollback;