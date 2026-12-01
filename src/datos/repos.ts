import { supabase } from './supabase';
import type { Categoria, Cuenta, Gasto, Id, Movimiento, Objetivo, PagoSaldo } from '../dominio/tipos';

type Tabla = 'cuenta' | 'objetivo' | 'movimiento' | 'categoria' | 'gasto' | 'pago_saldo';

function ok<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return (r.data ?? []) as T;
}
async function listar<T>(tabla: Tabla): Promise<T[]> {
  return ok<T[]>(await supabase.from(tabla).select('*') as never);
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

export async function actualizarNombre(id: Id, nombre: string): Promise<void> {
  const { error } = await supabase.from('perfil').update({ nombre } as never).eq('id', id);
  if (error) throw new Error(error.message);
}
