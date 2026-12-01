import { saldoObjetivo } from './ahorro';
import type { Gasto, Id, Movimiento, Objetivo, PagoSaldo } from './tipos';

export function totalAhorrado(objetivos: Objetivo[], movs: Movimiento[]): number {
  return objetivos.filter((o) => !o.archivado).reduce((a, o) => a + saldoObjetivo(movs, o.id), 0);
}

const efecto = (m: Movimiento) => (m.tipo === 'aporte' || m.tipo === 'asignacion' ? m.monto : m.tipo === 'retiro' ? -m.monto : 0);
const claveMes = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

/** Neto ahorrado por mes (aportes + asignaciones − retiros) de los objetivos dados; de más viejo a más nuevo. */
export function ahorroPorMes(movs: Movimiento[], objetivoIds: Id[], hoy: Date, meses: number): { mes: string; neto: number }[] {
  const ids = new Set(objetivoIds);
  const salida: { mes: string; neto: number }[] = [];
  for (let i = meses - 1; i >= 0; i--) {
    const mes = claveMes(new Date(hoy.getFullYear(), hoy.getMonth() - i, 1));
    const neto = movs
      .filter((m) => m.objetivo_id !== null && ids.has(m.objetivo_id) && m.fecha.startsWith(mes))
      .reduce((a, m) => a + efecto(m), 0);
    salida.push({ mes, neto });
  }
  return salida;
}

/** Meses seguidos con neto positivo. Si el mes actual todavía no suma, se cuenta desde el anterior. */
export function racha(movs: Movimiento[], objetivoIds: Id[], hoy: Date): number {
  const serie = ahorroPorMes(movs, objetivoIds, hoy, 60).reverse();
  let i = serie[0].neto > 0 ? 0 : 1;
  let cuenta = 0;
  while (i < serie.length && serie[i].neto > 0) { cuenta++; i++; }
  return cuenta;
}

export type ClaseActividad = Movimiento['tipo'] | 'gasto' | 'pago';
export interface Actividad { id: Id; fecha: string; clase: ClaseActividad; monto: number; quien: Id }

export function actividad(movs: Movimiento[], gastos: Gasto[], pagos: PagoSaldo[], limite: number): Actividad[] {
  const todo: Actividad[] = [
    ...movs.map((m) => ({ id: m.id, fecha: m.fecha, clase: m.tipo as ClaseActividad, monto: m.monto, quien: m.persona })),
    ...gastos.map((g) => ({ id: g.id, fecha: g.fecha, clase: 'gasto' as const, monto: g.monto, quien: g.pago })),
    ...pagos.map((p) => ({ id: p.id, fecha: p.fecha, clase: 'pago' as const, monto: p.monto, quien: p.de })),
  ];
  return todo.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, limite);
}