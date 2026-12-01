import { partes, saldoEntre, totalesPorCategoria, totalesPorPersona } from './gastos';
import type { Gasto, PagoSaldo } from './tipos';

const g = (p: Partial<Gasto>): Gasto => ({ id: 'g', fecha: '2026-12-05', monto: 0, categoria_id: 'c1', pago: 'p1', pct_persona1: 50, descripcion: null, creado_por: 'p1', ...p });
const pago = (de: string, a: string, monto: number): PagoSaldo => ({ id: 'x', fecha: '2026-12-10', de, a, monto, creado_por: de });

test('partes con redondeo', () => {
  expect(partes(g({ monto: 10001, pct_persona1: 50 }))).toEqual({ persona1: 5001, persona2: 5000 });
  expect(partes(g({ monto: 1000000, pct_persona1: 60 }))).toEqual({ persona1: 600000, persona2: 400000 });
  expect(partes(g({ monto: 1000, pct_persona1: 0 }))).toEqual({ persona1: 0, persona2: 1000 });
  expect(partes(g({ monto: 1000, pct_persona1: 100 }))).toEqual({ persona1: 1000, persona2: 0 });
});

const gastos = [g({ monto: 2000000, pct_persona1: 60, pago: 'p1' }), g({ monto: 300000, pct_persona1: 50, pago: 'p2' })];
test('saldoEntre', () => {
  expect(saldoEntre(gastos, [], 'p1', 'p2')).toEqual({ deudor: 'p2', acreedor: 'p1', monto: 650000 });
  expect(saldoEntre(gastos, [pago('p2', 'p1', 650000)], 'p1', 'p2')).toBeNull();
  expect(saldoEntre(gastos, [pago('p2', 'p1', 700000)], 'p1', 'p2')).toEqual({ deudor: 'p1', acreedor: 'p2', monto: 50000 });
});

test('totales ignoran otro mes', () => {
  const gs = [g({ monto: 100, categoria_id: 'a' }), g({ monto: 50, categoria_id: 'a' }), g({ monto: 999, categoria_id: 'a', fecha: '2026-11-30' })];
  expect(totalesPorCategoria(gs, '2026-12').get('a')).toBe(150);
  const t = totalesPorPersona([g({ monto: 1001, pago: 'p1', pct_persona1: 50, creado_por: 'p1' }), ...gs.slice(2)], '2026-12', 'p1', 'p2');
  expect(t.pagado).toEqual({ p1: 1001 });
  expect(t.corresponde).toEqual({ p1: 501, p2: 500 });
});

