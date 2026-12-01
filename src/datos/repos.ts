import { supabase } from './supabase';
import type { Categoria, Cuenta, DescuentoFijo, Gasto, Id, Movimiento, Objetivo, PagoSaldo, Sueldo } from '../dominio/tipos';

type Tabla = 'cuenta' | 'objetivo' | 'movimiento' | 'categoria' | 'gasto' | 'pago_saldo' | 'descuento_fijo';

function ok<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return (r.data ?? []) as T;
}
const PAGINA = 1000;
async function listar<T>(tabla: Tabla): Promise<T[]> {
  const todas: T[] = [];
  for (let desde = 0; ; desde += PAGINA) {
    const r = await supabase.from(tabla).select('*').order('id').range(desde, desde + PAGINA - 1);
    const pagina = ok<T[]>(r as never);
    todas.push(...pagina);
    if (pagina.length < PAGINA) return todas;
  }
}

/** Lo "sin asignar" de cada cuenta visible, calculado en la base con todos los movimientos. */
export async function listarSinAsignar(): Promise<Record<Id, number>> {
  const { data, error } = await supabase.rpc('sin_asignar_todas');
  if (error) throw new Error(error.message);
  return Object.fromEntries(((data ?? []) as { cuenta_id: Id; monto: number }[]).map((r) => [r.cuenta_id, Number(r.monto)]));
}
async function insertar(tabla: Tabla, fila: object): Promise<void> {
  const { error } = await supabase.from(tabla).insert(fila as never);
  if (error) throw new Error(error.message);
}
async function guardar(tabla: Tabla, fila: { id?: Id }): Promise<void> {
  if (!fila.id) return insertar(tabla, fila);
  const { id, ...resto } = fila;
  const { error } = await supabase.from(tabla).update(resto as never).eq('id', id);
  if (error) throw new Error(error.message);
}
async function borrar(tabla: Tabla, id: Id): Promise<void> {
  const { error } = await supabase.from(tabla).delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export const listarCuentas = () => listar<Cuenta>('cuenta');
export const guardarCuenta = (c: Omit<Cuenta, 'id'> & { id?: Id }) => guardar('cuenta', c);
export const listarObjetivos = () => listar<Objetivo>('objetivo');
export const guardarObjetivo = (o: Omit<Objetivo, 'id'> & { id?: Id }) => guardar('objetivo', o);
export const listarMovimientos = () => listar<Movimiento>('movimiento');
export const crearMovimiento = (m: Omit<Movimiento, 'id' | 'creado_por'>) => insertar('movimiento', m);
export const borrarMovimiento = (id: Id) => borrar('movimiento', id);
export const listarCategorias = () => listar<Categoria>('categoria');
export const guardarCategoria = (c: Omit<Categoria, 'id'> & { id?: Id }) => guardar('categoria', c);
export const listarGastos = () => listar<Gasto>('gasto');
export const crearGasto = (g: Omit<Gasto, 'id' | 'creado_por'>) => insertar('gasto', g);
export const borrarGasto = (id: Id) => borrar('gasto', id);
export const listarPagos = () => listar<PagoSaldo>('pago_saldo');
export const crearPago = (p: Omit<PagoSaldo, 'id' | 'creado_por'>) => insertar('pago_saldo', p);

export async function actualizarPerfil(id: Id, cambios: { nombre: string; avatar: string; color: string; tema: string }): Promise<void> {
  const { error } = await supabase.from('perfil').update(cambios as never).eq('id', id);
  if (error) throw new Error(error.message);
}

// Finanzas personales (privadas: la base solo devuelve lo propio).
export async function listarSueldo(): Promise<Sueldo | null> {
  const filas = ok<Sueldo[]>(await supabase.from('sueldo').select('*') as never);
  return filas[0] ?? null;
}
export async function guardarSueldo(persona: Id, s: { monto: number; cuenta_id: Id | null; dia_cobro: number | null }): Promise<void> {
  const { error } = await supabase.from('sueldo').upsert({ persona, ...s } as never, { onConflict: 'persona' });
  if (error) throw new Error(error.message);
}
export const listarDescuentos = () => listar<DescuentoFijo>('descuento_fijo');
export const crearDescuento = (d: Omit<DescuentoFijo, 'id' | 'persona'>) => insertar('descuento_fijo', d);
export const borrarDescuento = (id: Id) => borrar('descuento_fijo', id);