import { puedeRetirarDeCuenta, saldoCuenta, saldoObjetivo, distribucionObjetivo, sinAsignar, avance, estimarFecha, puedeRetirar, puedeAsignar } from './ahorro';
import type { Movimiento, Objetivo } from './tipos';

let n = 0;
const mov = (tipo: Movimiento['tipo'], monto: number, objetivo_id: string | null, cuenta_id: string, fecha = '2026-11-10'): Movimiento =>
  ({ id: `m${++n}`, fecha, tipo, monto, persona: 'u1', objetivo_id, cuenta_id, creado_por: 'u1' });

const O1: Objetivo = { id: 'O1', tipo: 'conjunto', dueno: null, nombre: 'Mudanza', monto_meta: 1000000, fecha_meta: null, archivado: false };
const movs = [
  mov('aporte', 300000, 'O1', 'C1'),
  mov('aporte', 200000, 'O1', 'C2'),
  mov('retiro', 50000, 'O1', 'C1'),
  mov('ajuste', 20000, null, 'C1'),
  mov('asignacion', 10000, 'O1', 'C1'),
];

test('saldos', () => {
  expect(saldoCuenta(movs, 'C1')).toBe(270000);
  expect(saldoObjetivo(movs, 'O1')).toBe(460000);
});
test('distribución', () => {
  expect(distribucionObjetivo(movs, 'O1')).toEqual([{ cuentaId: 'C1', monto: 260000 }, { cuentaId: 'C2', monto: 200000 }]);
});
test('sin asignar y puedeAsignar', () => {
  expect(sinAsignar(movs, 'C1')).toBe(10000);
  expect(puedeAsignar(movs, 'C1', 10001)).toBe(false);
  expect(puedeAsignar(movs, 'C1', 10000)).toBe(true);
});
test('puedeRetirar', () => {
  expect(puedeRetirar(movs, 'O1', 460001)).toBe(false);
  expect(puedeRetirar(movs, 'O1', 460000)).toBe(true);
});
test('avance', () => {
  expect(avance(O1, movs)).toEqual({ ahorrado: 460000, falta: 540000, pct: 46 });
});
test('estimarFecha', () => {
  const f = estimarFecha(O1, movs, new Date(2026, 11, 1))!;
  expect(f.getFullYear()).toBe(2027);
  expect(f.getMonth()).toBe(3);
  expect(estimarFecha(O1, [], new Date(2026, 11, 1))).toBeNull();
  expect(estimarFecha(O1, movs, new Date(2027, 11, 1))).toBeNull();
});
test('estimarFecha si ya llegó devuelve hoy', () => {
  const hoy = new Date(2026, 11, 1);
  const lleno = [mov('aporte', 1000000, 'O1', 'C1')];
  expect(estimarFecha(O1, lleno, hoy)).toEqual(hoy);
});

test('puedeRetirarDeCuenta mira lo que el objetivo tiene en esa cuenta', () => {
  expect(puedeRetirarDeCuenta(movs, 'O1', 'C2', 200001)).toBe(false);
  expect(puedeRetirarDeCuenta(movs, 'O1', 'C2', 200000)).toBe(true);
  expect(puedeRetirarDeCuenta(movs, 'O1', 'C1', 260000)).toBe(true);
  expect(puedeRetirarDeCuenta(movs, 'O1', 'C1', 260001)).toBe(false);
});
