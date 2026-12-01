import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Cuentas from './Cuentas';
import type { Movimiento } from '../dominio/tipos';

const { crearMovimiento, guardarCuenta, recargar } = vi.hoisted(() => ({ crearMovimiento: vi.fn(), guardarCuenta: vi.fn(), recargar: vi.fn() }));
vi.mock('../datos/repos', () => ({ crearMovimiento, guardarCuenta }));
const mv = (tipo: Movimiento['tipo'], monto: number, objetivo_id: string | null): Movimiento =>
  ({ id: Math.random().toString(), fecha: '2026-11-10', tipo, monto, persona: 'u1', objetivo_id, cuenta_id: 'c1', creado_por: 'u1' });
vi.mock('../datos/useDatos', () => ({
  useDatos: () => ({
    cuentas: [
      { id: 'c1', dueno: 'u1', nombre: 'Caja de ahorro', banco: 'Itaú', privada: true },
      { id: 'c2', dueno: 'u2', nombre: 'Principal', banco: 'Ueno', privada: false },
    ],
    movimientos: [mv('aporte', 300000, 'o1'), mv('retiro', 50000, 'o1'), mv('ajuste', 20000, null)],
    sinAsignarPorCuenta: {},
    recargar,
  }),
}));
vi.mock('../sesion/SesionProvider', () => ({
  useSesion: () => ({ usuario: { id: 'u1', nombre: 'Raulo', orden: 1 }, otro: { id: 'u2', nombre: 'Ana', orden: 2 } }),
}));

beforeEach(() => { crearMovimiento.mockReset().mockResolvedValue(undefined); recargar.mockReset().mockResolvedValue(undefined); });

test('lista agrupada con saldo, sin asignar y privada', () => {
  render(<Cuentas />);
  expect(screen.getByText('Mis cuentas')).toBeInTheDocument();
  expect(screen.getByText('Cuentas de Ana')).toBeInTheDocument();
  expect(screen.getByText('₲ 270.000')).toBeInTheDocument();
  expect(screen.getByText('Sin asignar ₲ 20.000')).toBeInTheDocument();
  expect(screen.getByText('Privada')).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Editar' })).toHaveLength(1);
  expect(screen.getAllByRole('button', { name: 'Ajustar saldo' })).toHaveLength(1);
});

test('ajustar saldo crea un ajuste por la diferencia', async () => {
  const u = userEvent.setup();
  render(<Cuentas />);
  await u.click(screen.getByRole('button', { name: 'Ajustar saldo' }));
  await u.type(screen.getByLabelText('Saldo real'), '275.000');
  await u.click(screen.getByRole('button', { name: 'Guardar' }));
  expect(crearMovimiento).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'ajuste', monto: 5000, objetivo_id: null, cuenta_id: 'c1', persona: 'u1' }));
});

test('diferencia 0 no crea nada', async () => {
  const u = userEvent.setup();
  render(<Cuentas />);
  await u.click(screen.getByRole('button', { name: 'Ajustar saldo' }));
  await u.type(screen.getByLabelText('Saldo real'), '270000');
  await u.click(screen.getByRole('button', { name: 'Guardar' }));
  expect(crearMovimiento).not.toHaveBeenCalled();
});
