import { actividad, ahorroPorMes, racha, totalAhorrado } from './resumen';
import type { Gasto, Movimiento, Objetivo, PagoSaldo } from './tipos';

let n = 0;
const mv = (tipo: Movimiento['tipo'], monto: number, fecha: string, objetivo_id: string | null = 'O1', cuenta_id = 'C1'): Movimiento =>
  ({ id: `m${++n}`, fecha, tipo, monto, persona: 'u1', objetivo_id, cuenta_id, creado_por: 'u1' });
const obj = (id: string, archivado = false): Objetivo => ({ id, tipo: 'conjunto', dueno: null, nombre: id, monto_meta: 1000000, fecha_meta: null, archivado });

const hoy = new Date(2026, 11, 15); // 15-dic-2026
const movs = [
  mv('aporte', 300000, '2026-10-05'),
  mv('aporte', 200000, '2026-11-10'),
  mv('retiro', 50000, '2026-11-20'),
  mv('aporte', 100000, '2026-12-02'),
  mv('ajuste', 7000, '2026-12-03', null),
  mv('aporte', 999, '2026-12-04', 'O9'), // objetivo que no se muestra
];

test('totalAhorrado suma solo los objetivos dados (no archivados)', () => {
  expect(totalAhorrado([obj('O1'), obj('O2', true)], movs)).toBe(300000 + 200000 - 50000 + 100000);
});

test('ahorroPorMes devuelve los últimos meses con su neto, de más viejo a más nuevo', () => {
  const r = ahorroPorMes(movs, ['O1'], hoy, 4);
  expect(r).toEqual([
    { mes: '2026-09', neto: 0 },
    { mes: '2026-10', neto: 300000 },
    { mes: '2026-11', neto: 150000 },
    { mes: '2026-12', neto: 100000 },
  ]);
});

test('racha cuenta meses seguidos con neto positivo hasta el mes actual', () => {
  expect(racha(movs, ['O1'], hoy)).toBe(3);
  expect(racha([], ['O1'], hoy)).toBe(0);
});

test('racha: si el mes actual todavía no tiene aportes, cuenta desde el anterior', () => {
  const m = [mv('aporte', 1, '2026-10-05'), mv('aporte', 1, '2026-11-05')];
  expect(racha(m, ['O1'], hoy)).toBe(2);
});

test('actividad mezcla movimientos, gastos y pagos, del más nuevo al más viejo', () => {
  const gastos: Gasto[] = [{ id: 'g1', fecha: '2026-12-05', monto: 80000, categoria_id: 'k', pago: 'u2', pct_persona1: 50, descripcion: null, creado_por: 'u2' }];
  const pagos: PagoSaldo[] = [{ id: 'p1', fecha: '2026-12-10', de: 'u2', a: 'u1', monto: 40000, creado_por: 'u2' }];
  const r = actividad(movs, gastos, pagos, 3);
  expect(r.map((a) => [a.clase, a.fecha, a.monto])).toEqual([
    ['pago', '2026-12-10', 40000],
    ['gasto', '2026-12-05', 80000],
    ['aporte', '2026-12-04', 999],
  ]);
});