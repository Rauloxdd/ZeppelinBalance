export type Id = string;
export interface Perfil { id: Id; nombre: string; orden: 1 | 2; avatar?: string; color?: string; tema?: 'femenino' | 'masculino' }
export interface Cuenta { id: Id; dueno: Id; nombre: string; banco: string; privada: boolean }
export interface Objetivo { id: Id; tipo: 'conjunto' | 'personal'; dueno: Id | null; nombre: string; monto_meta: number; fecha_meta: string | null; archivado: boolean }
export type TipoMovimiento = 'aporte' | 'retiro' | 'ajuste' | 'asignacion';
export interface Movimiento { id: Id; fecha: string; tipo: TipoMovimiento; monto: number; persona: Id; objetivo_id: Id | null; cuenta_id: Id; creado_por: Id }
export interface Categoria { id: Id; nombre: string; pct_persona1: number; archivada: boolean }
export interface Gasto { id: Id; fecha: string; monto: number; categoria_id: Id; pago: Id; pct_persona1: number; descripcion: string | null; creado_por: Id }
export interface PagoSaldo { id: Id; fecha: string; de: Id; a: Id; monto: number; creado_por: Id }
export interface Sueldo { persona: Id; monto: number; cuenta_id: Id | null; dia_cobro: number | null }
export interface DescuentoFijo { id: Id; persona: Id; nombre: string; tipo: 'monto' | 'porcentaje'; valor: number }
