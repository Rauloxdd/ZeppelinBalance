import { crearMovimiento, listarCuentas } from './repos';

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
