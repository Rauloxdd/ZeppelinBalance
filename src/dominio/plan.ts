import { avance } from './ahorro';
import { hoyLocal } from './fechas';
import type { Movimiento, Objetivo } from './tipos';

export interface Plan {
  /** Meses que quedan hasta la fecha límite, contando el actual (0 si ya pasó). */
  mesesRestantes: number;
  /** Cuánto hay que juntar por mes para llegar a la meta. */
  cuota: number;
  aportadoEsteMes: number;
  faltaEsteMes: number;
  cumplida: boolean;
  vencido: boolean;
}

/** Último día del mes que cierra un plan de `meses` meses contando el actual. */
export function fechaFinPlan(hoy: Date, meses: number): string {
  return hoyLocal(new Date(hoy.getFullYear(), hoy.getMonth() + meses, 0));
}

export function mesesHasta(hoy: Date, fecha: string): number {
  const fin = new Date(Number(fecha.slice(0, 4)), Number(fecha.slice(5, 7)) - 1, Number(fecha.slice(8, 10)));
  const hoyDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (fin < hoyDia) return 0;
  return (fin.getFullYear() * 12 + fin.getMonth()) - (hoy.getFullYear() * 12 + hoy.getMonth()) + 1;
}

export function planCuotas(objetivo: Objetivo, movs: Movimiento[], hoy: Date): Plan | null {
  if (!objetivo.fecha_meta) return null;
  const { falta } = avance(objetivo, movs);
  const mes = hoyLocal(hoy).slice(0, 7);
  const aportadoEsteMes = movs
    .filter((m) => m.objetivo_id === objetivo.id && m.fecha.startsWith(mes))
    .reduce((a, m) => a + (m.tipo === 'aporte' || m.tipo === 'asignacion' ? m.monto : m.tipo === 'retiro' ? -m.monto : 0), 0);
  const mesesRestantes = mesesHasta(hoy, objetivo.fecha_meta);
  const vencido = mesesRestantes === 0 && falta > 0;
  const pendienteAlInicio = falta + Math.max(0, aportadoEsteMes);
  const cuota = falta === 0 && aportadoEsteMes <= 0 ? 0 : vencido ? falta : Math.ceil(pendienteAlInicio / Math.max(1, mesesRestantes));
  const faltaEsteMes = Math.max(0, cuota - Math.max(0, aportadoEsteMes));
  return { mesesRestantes, cuota, aportadoEsteMes, faltaEsteMes, cumplida: faltaEsteMes === 0, vencido };
}
