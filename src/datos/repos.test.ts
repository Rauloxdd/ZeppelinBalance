import { borrarDescuento, crearDescuento, crearMovimiento, guardarSueldo, listarCuentas, listarSueldo } from './repos';

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('./supabase', () => ({ supabase: { from } }));

const lista = (rango: (a: number, b: number) => Promise<unknown>) => ({ select: () => ({ order: () => ({ range: rango }) }) });
const m = { fecha: '2026-12-01', tipo: 'aporte' as const, monto: 1000, persona: 'u1', objetivo_id: 'o1', cuenta_id: 'c1' };

test('crearMovimiento inserta en movimiento sin creado_por', async () => {
  const insert = vi.fn().mockResolvedValue({ error: null });
  from.mockReturnValue({ insert });
  await crearMovimiento(m);
  expect(from).toHaveBeenCalledWith('movimiento');
  expect(insert).toHaveBeenCalledWith(m);
  expect(insert.mock.calls[0][0]).not.toHaveProperty('creado_por');
});

test('error de Supabase se propaga como Error', async () => {
  from.mockReturnValue({ insert: vi.fn().mockResolvedValue({ error: { message: 'rechazado por la base' } }) });
  await expect(crearMovimiento(m)).rejects.toThrow('rechazado por la base');
  from.mockReturnValue(lista(() => Promise.resolve({ data: null, error: { message: 'sin sesión' } })));
  await expect(listarCuentas()).rejects.toThrow('sin sesión');
});

test('listar pide todas las páginas de 1000 filas', async () => {
  const rango = vi.fn()
    .mockResolvedValueOnce({ data: Array.from({ length: 1000 }, (_, i) => ({ id: String(i) })), error: null })
    .mockResolvedValueOnce({ data: [{ id: 'x' }, { id: 'y' }, { id: 'z' }], error: null });
  from.mockReturnValue(lista(rango));
  expect(await listarCuentas()).toHaveLength(1003);
  expect(rango).toHaveBeenNthCalledWith(1, 0, 999);
  expect(rango).toHaveBeenNthCalledWith(2, 1000, 1999);
});

test('guardarSueldo hace upsert por persona', async () => {
  const upsert = vi.fn().mockResolvedValue({ error: null });
  from.mockReturnValue({ upsert });
  await guardarSueldo('u1', { monto: 5000000, cuenta_id: 'c1', dia_cobro: 28 });
  expect(from).toHaveBeenCalledWith('sueldo');
  expect(upsert).toHaveBeenCalledWith({ persona: 'u1', monto: 5000000, cuenta_id: 'c1', dia_cobro: 28 }, { onConflict: 'persona' });
});

test('listarSueldo devuelve el sueldo propio o null', async () => {
  from.mockReturnValue({ select: vi.fn().mockResolvedValue({ data: [{ persona: 'u1', monto: 5, cuenta_id: null, dia_cobro: null }], error: null }) });
  expect(await listarSueldo()).toEqual({ persona: 'u1', monto: 5, cuenta_id: null, dia_cobro: null });
  from.mockReturnValue({ select: vi.fn().mockResolvedValue({ data: [], error: null }) });
  expect(await listarSueldo()).toBeNull();
});

test('crear y borrar descuentos fijos', async () => {
  const insert = vi.fn().mockResolvedValue({ error: null });
  from.mockReturnValue({ insert });
  await crearDescuento({ nombre: 'IPS', tipo: 'porcentaje', valor: 9 });
  expect(from).toHaveBeenCalledWith('descuento_fijo');
  expect(insert).toHaveBeenCalledWith({ nombre: 'IPS', tipo: 'porcentaje', valor: 9 });
  const eq = vi.fn().mockResolvedValue({ error: null });
  from.mockReturnValue({ delete: () => ({ eq }) });
  await borrarDescuento('d1');
  expect(eq).toHaveBeenCalledWith('id', 'd1');
});