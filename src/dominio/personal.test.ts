import { descuentoMonto, resumenPersonal } from './personal';
import type { DescuentoFijo, Gasto, Movimiento, PagoSaldo, Sueldo } from './tipos';

const yo = 'u1', otro = 'u2';
const hoy = new Date(2026, 11, 15);
let n = 0;
const mov = (tipo: Movimiento['tipo'], monto: number, persona: string, fecha = '2026-12-05'): Movimiento =>
  ({ id: `m${++n}`, fecha, tipo, monto, persona, objetivo_id: 'O1', cuenta_id: 'C1', creado_por: persona });
const gasto = (monto: number, pago: string, fecha = '2026-12-04'): Gasto =>
  ({ id: `g${++n}`, fecha, monto, categoria_id: 'k', pago, pct_persona1: 50, descripcion: null, creado_por: pago });
const pagoSaldo = (de: string, a: string, monto: number, fecha = '2026-12-07'): PagoSaldo => ({ id: `p${++n}`, fecha, de, a, monto, creado_por: de });

const sueldo: Sueldo = { persona: yo, monto: 5000000, cuenta_id: 'C1', dia_cobro: 28 };
const descuentos: DescuentoFijo[] = [
  { id: 'd1', persona: yo, nombre: 'IPS', tipo: 'porcentaje', valor: 9 },
  { id: 'd2', persona: yo, nombre: 'Seguro', tipo: 'monto', valor: 150000 },
];

test('descuentoMonto: porcentaje sobre el sueldo (redondeado) o monto fijo', () => {
  expect(descuentoMonto(descuentos[0], 5000000)).toBe(450000);
  expect(descuentoMonto(descuentos[1], 5000000)).toBe(150000);
  expect(descuentoMonto({ ...descuentos[0], valor: 9 }, 1000001)).toBe(90000);
});

test('sin sueldo cargado no hay resumen', () => {
  expect(resumenPersonal({ sueldo: null, descuentos: [], movimientos: [], gastos: [], pagos: [], yo, hoy }).tieneSueldo).toBe(false);
});

test('neto = sueldo menos los descuentos fijos', () => {
  const r = resumenPersonal({ sueldo, descuentos, movimientos: [], gastos: [], pagos: [], yo, hoy });
  expect(r.bruto).toBe(5000000);
  expect(r.lineasDescuento).toEqual([{ id: 'd1', nombre: 'IPS', monto: 450000 }, { id: 'd2', nombre: 'Seguro', monto: 150000 }]);
  expect(r.totalDescuentos).toBe(600000);
  expect(r.neto).toBe(4400000);
  expect(r.queda).toBe(4400000);
});

test('te queda = neto - aportes tuyos + retiros - gastos que pagaste - saldos pagados + saldos cobrados (solo este mes)', () => {
  const r = resumenPersonal({
    sueldo, descuentos,
    movimientos: [
      mov('aporte', 1000000, yo), mov('aporte', 700000, otro), mov('retiro', 100000, yo),
      mov('aporte', 999999, yo, '2026-11-20'), mov('asignacion', 50000, yo), mov('ajuste', 7000, yo),
    ],
    gastos: [gasto(300000, yo), gasto(500000, otro), gasto(111111, yo, '2026-11-30')],
    pagos: [pagoSaldo(yo, otro, 80000), pagoSaldo(otro, yo, 20000), pagoSaldo(yo, otro, 55555, '2026-11-02')],
    yo, hoy,
  });
  expect(r.aportes).toBe(1000000);
  expect(r.retiros).toBe(100000);
  expect(r.gastosPagados).toBe(300000);
  expect(r.saldoPagado).toBe(80000);
  expect(r.saldoCobrado).toBe(20000);
  expect(r.queda).toBe(3140000);
});

test('si los descuentos superan el sueldo, el neto no baja de cero', () => {
  const r = resumenPersonal({ sueldo: { ...sueldo, monto: 100000 }, descuentos, movimientos: [], gastos: [], pagos: [], yo, hoy });
  expect(r.neto).toBe(0);
});