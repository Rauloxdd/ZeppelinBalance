import type { Cuenta, Gasto, Movimiento, Objetivo, PagoSaldo, Categoria } from '../dominio/tipos';

export const yo = { id: 'u1', nombre: 'Raulo', orden: 1 as const };
export const elOtro = { id: 'u2', nombre: 'Ana', orden: 2 as const };

let n = 0;
const mv = (tipo: Movimiento['tipo'], monto: number, objetivo_id: string | null, cuenta_id: string, creado_por = 'u1'): Movimiento =>
  ({ id: `m${++n}`, fecha: '2026-11-10', tipo, monto, persona: creado_por, objetivo_id, cuenta_id, creado_por });

export const cuentas: Cuenta[] = [
  { id: 'c1', dueno: 'u1', nombre: 'Caja', banco: 'Itaú', privada: false },
  { id: 'c2', dueno: 'u2', nombre: 'Principal', banco: 'Ueno', privada: false },
  { id: 'c3', dueno: 'u1', nombre: 'Secreta', banco: 'Visión', privada: true },
];
export const objetivos: Objetivo[] = [
  { id: 'o1', tipo: 'conjunto', dueno: null, nombre: 'Mudanza', monto_meta: 1000000, fecha_meta: null, archivado: false },
  { id: 'o2', tipo: 'personal', dueno: 'u1', nombre: 'Notebook', monto_meta: 500000, fecha_meta: null, archivado: false },
];
export const movimientos: Movimiento[] = [
  mv('aporte', 300000, 'o1', 'c1'),
  mv('aporte', 200000, 'o1', 'c2', 'u2'),
  mv('retiro', 50000, 'o1', 'c1'),
  mv('ajuste', 20000, null, 'c1'),
  mv('asignacion', 10000, 'o1', 'c1'),
];
export const categorias: Categoria[] = [
  { id: 'k1', nombre: 'Alquiler', pct_persona1: 60, archivada: false },
  { id: 'k2', nombre: 'Súper', pct_persona1: 50, archivada: false },
];
export const gastos: Gasto[] = [
  { id: 'g1', fecha: '2026-12-02', monto: 2000000, categoria_id: 'k1', pago: 'u1', pct_persona1: 60, descripcion: null, creado_por: 'u1' },
  { id: 'g2', fecha: '2026-12-03', monto: 300000, categoria_id: 'k2', pago: 'u2', pct_persona1: 50, descripcion: 'compras', creado_por: 'u2' },
];
export const pagos: PagoSaldo[] = [];

export const datos = {
  cuentas, objetivos, movimientos, categorias, gastos, pagos,
  cargando: false, error: null, recargar: vi.fn(() => Promise.resolve()), sinAsignarPorCuenta: {} as Record<string, number>, sueldo: null as import('../dominio/tipos').Sueldo | null, descuentos: [] as import('../dominio/tipos').DescuentoFijo[],
};
