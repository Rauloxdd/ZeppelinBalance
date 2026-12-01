import { fechaFinPlan, mesesHasta, planCuotas } from './plan';
import type { Movimiento, Objetivo } from './tipos';

let n = 0;
const mov = (tipo: Movimiento['tipo'], monto: number, fecha: string): Movimiento =>
  ({ id: `m${++n}`, fecha, tipo, monto, persona: 'u1', objetivo_id: 'O1', cuenta_id: 'C1', creado_por: 'u1' });
const obj = (fecha_meta: string | null, meta = 1000000): Objetivo =>
  ({ id: 'O1', tipo: 'conjunto', dueno: null, nombre: 'Mudanza', monto_meta: meta, fecha_meta, archivado: false });

const hoy = new Date(2026, 11, 15); // 15-dic-2026

test('fechaFinPlan: último día del mes N-1 meses adelante', () => {
  expect(fechaFinPlan(hoy, 1)).toBe('2026-12-31');
  expect(fechaFinPlan(hoy, 6)).toBe('2027-05-31');
  expect(fechaFinPlan(hoy, 3)).toBe('2027-02-28');
  expect(fechaFinPlan(new Date(2027, 0, 31), 2)).toBe('2027-02-28');
});

test('mesesHasta cuenta el mes actual y el de la fecha límite', () => {
  expect(mesesHasta(hoy, '2027-05-31')).toBe(6);
  expect(mesesHasta(hoy, '2026-12-31')).toBe(1);
  expect(mesesHasta(hoy, '2026-12-10')).toBe(0); // ya pasó
  expect(mesesHasta(hoy, '2026-11-30')).toBe(0);
});

test('sin fecha límite no hay plan', () => {
  expect(planCuotas(obj(null), [], hoy)).toBeNull();
});

test('cuota = lo que falta dividido en los meses que quedan (redondeo hacia arriba)', () => {
  const p = planCuotas(obj('2027-05-31'), [mov('aporte', 460000, '2026-11-10')], hoy)!;
  expect(p.mesesRestantes).toBe(6);
  expect(p.cuota).toBe(90000);
  expect(p.aportadoEsteMes).toBe(0);
  expect(p.faltaEsteMes).toBe(90000);
  expect(p.cumplida).toBe(false);
  expect(planCuotas(obj('2027-05-31', 1000001), [mov('aporte', 460000, '2026-11-10')], hoy)!.cuota).toBe(90001);
});

test('lo aportado este mes no cambia la cuota del mes: solo baja lo que falta', () => {
  const p = planCuotas(obj('2027-05-31'), [mov('aporte', 460000, '2026-11-10'), mov('aporte', 50000, '2026-12-02')], hoy)!;
  expect(p.cuota).toBe(90000);
  expect(p.aportadoEsteMes).toBe(50000);
  expect(p.faltaEsteMes).toBe(40000);
  const lleno = planCuotas(obj('2027-05-31'), [mov('aporte', 460000, '2026-11-10'), mov('aporte', 95000, '2026-12-02')], hoy)!;
  expect(lleno.cumplida).toBe(true);
  expect(lleno.faltaEsteMes).toBe(0);
});

test('los retiros restan del mes', () => {
  const p = planCuotas(obj('2027-05-31'), [mov('aporte', 100000, '2026-12-01'), mov('retiro', 30000, '2026-12-03')], hoy)!;
  expect(p.aportadoEsteMes).toBe(70000);
});

test('fecha vencida: todo lo que falta es para ya', () => {
  const p = planCuotas(obj('2026-11-30'), [mov('aporte', 460000, '2026-11-10')], hoy)!;
  expect(p.vencido).toBe(true);
  expect(p.cuota).toBe(540000);
});

test('meta lograda: cuota cero', () => {
  const p = planCuotas(obj('2027-05-31'), [mov('aporte', 1000000, '2026-11-10')], hoy)!;
  expect(p.cuota).toBe(0);
  expect(p.cumplida).toBe(true);
});