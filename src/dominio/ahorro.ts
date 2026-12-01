import type { Id, Movimiento, Objetivo } from './tipos';

const suma = (xs: Movimiento[], f: (m: Movimiento) => number) => xs.reduce((a, m) => a + f(m), 0);
const efectoObjetivo = (m: Movimiento) =>
  m.tipo === 'aporte' || m.tipo === 'asignacion' ? m.monto : m.tipo === 'retiro' ? -m.monto : 0;

export function saldoCuenta(movs: Movimiento[], cuentaId: Id): number {
  return suma(movs.filter((m) => m.cuenta_id === cuentaId), (m) =>
    m.tipo === 'aporte' ? m.monto : m.tipo === 'retiro' ? -m.monto : m.tipo === 'ajuste' ? m.monto : 0);
}

export function saldoObjetivo(movs: Movimiento[], objetivoId: Id): number {
  return suma(movs.filter((m) => m.objetivo_id === objetivoId), efectoObjetivo);
}

export function distribucionObjetivo(movs: Movimiento[], objetivoId: Id): { cuentaId: Id; monto: number }[] {
  const por = new Map<Id, number>();
  for (const m of movs.filter((x) => x.objetivo_id === objetivoId)) {
    por.set(m.cuenta_id, (por.get(m.cuenta_id) ?? 0) + efectoObjetivo(m));
  }
  return [...por.entries()]
    .filter(([, monto]) => monto !== 0)
    .map(([cuentaId, monto]) => ({ cuentaId, monto }))
    .sort((a, b) => b.monto - a.monto);
}

export function sinAsignar(movs: Movimiento[], cuentaId: Id): number {
  const conObjetivo = movs.filter((m) => m.cuenta_id === cuentaId && m.objetivo_id !== null);
  return saldoCuenta(movs, cuentaId) - suma(conObjetivo, efectoObjetivo);
}

export function avance(objetivo: Objetivo, movs: Movimiento[]): { ahorrado: number; falta: number; pct: number } {
  const ahorrado = saldoObjetivo(movs, objetivo.id);
  const falta = Math.max(0, objetivo.monto_meta - ahorrado);
  const pct = objetivo.monto_meta > 0 ? Math.min(100, Math.max(0, Math.floor((ahorrado * 100) / objetivo.monto_meta))) : 0;
  return { ahorrado, falta, pct };
}

export function estimarFecha(objetivo: Objetivo, movs: Movimiento[], hoy: Date): Date | null {
  const { falta } = avance(objetivo, movs);
  if (falta === 0) return hoy;
  const desde = new Date(hoy);
  desde.setDate(desde.getDate() - 90);
  const recientes = movs.filter((m) => {
    const f = new Date(`${m.fecha}T00:00:00`);
    return m.objetivo_id === objetivo.id && f >= desde && f <= hoy;
  });
  const ritmo = suma(recientes, efectoObjetivo) / 3;
  if (ritmo <= 0) return null;
  const fecha = new Date(hoy);
  fecha.setMonth(fecha.getMonth() + Math.ceil(falta / ritmo));
  return fecha;
}

export function puedeRetirar(movs: Movimiento[], objetivoId: Id, monto: number): boolean {
  return monto <= saldoObjetivo(movs, objetivoId);
}

export function puedeRetirarDeCuenta(movs: Movimiento[], objetivoId: Id, cuentaId: Id, monto: number): boolean {
  return monto <= suma(movs.filter((m) => m.objetivo_id === objetivoId && m.cuenta_id === cuentaId), efectoObjetivo);
}

export function puedeAsignar(movs: Movimiento[], cuentaId: Id, monto: number): boolean {
  return monto <= sinAsignar(movs, cuentaId);
}
