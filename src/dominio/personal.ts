import { hoyLocal } from './fechas';
import type { DescuentoFijo, Gasto, Id, Movimiento, PagoSaldo, Sueldo } from './tipos';

export function descuentoMonto(d: DescuentoFijo, bruto: number): number {
  return d.tipo === 'porcentaje' ? Math.round((bruto * d.valor) / 100) : d.valor;
}

export interface ResumenPersonal {
  tieneSueldo: boolean;
  bruto: number;
  lineasDescuento: { id: Id; nombre: string; monto: number }[];
  totalDescuentos: number;
  neto: number;
  aportes: number;
  retiros: number;
  gastosPagados: number;
  saldoPagado: number;
  saldoCobrado: number;
  /** Lo que le queda del sueldo neto este mes después de todo lo que movió. */
  queda: number;
}

/** Cuentas del mes de una persona. Es información privada: se calcula solo con lo suyo. */
export function resumenPersonal(args: {
  sueldo: Sueldo | null; descuentos: DescuentoFijo[]; movimientos: Movimiento[]; gastos: Gasto[]; pagos: PagoSaldo[]; yo: Id; hoy: Date;
}): ResumenPersonal {
  const { sueldo, descuentos, movimientos, gastos, pagos, yo, hoy } = args;
  const mes = hoyLocal(hoy).slice(0, 7);
  const bruto = sueldo?.monto ?? 0;
  const lineasDescuento = descuentos.map((d) => ({ id: d.id, nombre: d.nombre, monto: descuentoMonto(d, bruto) }));
  const totalDescuentos = lineasDescuento.reduce((a, l) => a + l.monto, 0);
  const neto = Math.max(0, bruto - totalDescuentos);

  const delMes = movimientos.filter((m) => m.persona === yo && m.fecha.startsWith(mes));
  const aportes = delMes.filter((m) => m.tipo === 'aporte').reduce((a, m) => a + m.monto, 0);
  const retiros = delMes.filter((m) => m.tipo === 'retiro').reduce((a, m) => a + m.monto, 0);
  const gastosPagados = gastos.filter((g) => g.pago === yo && g.fecha.startsWith(mes)).reduce((a, g) => a + g.monto, 0);
  const saldoPagado = pagos.filter((p) => p.de === yo && p.fecha.startsWith(mes)).reduce((a, p) => a + p.monto, 0);
  const saldoCobrado = pagos.filter((p) => p.a === yo && p.fecha.startsWith(mes)).reduce((a, p) => a + p.monto, 0);

  return {
    tieneSueldo: sueldo !== null, bruto, lineasDescuento, totalDescuentos, neto,
    aportes, retiros, gastosPagados, saldoPagado, saldoCobrado,
    queda: neto - aportes + retiros - gastosPagados - saldoPagado + saldoCobrado,
  };
}
