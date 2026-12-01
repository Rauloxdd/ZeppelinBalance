import { crearMovimiento, listarCuentas } from './repos';

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('./supabase', () => ({ supabase: { from } }));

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
  from.mockReturnValue({ select: vi.fn().mockResolvedValue({ data: null, error: { message: 'sin sesión' } }) });
  await expect(listarCuentas()).rejects.toThrow('sin sesión');
});
