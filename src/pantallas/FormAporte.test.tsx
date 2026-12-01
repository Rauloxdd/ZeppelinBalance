import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import FormAporte from './FormAporte';

const { crearMovimiento } = vi.hoisted(() => ({ crearMovimiento: vi.fn() }));
vi.mock('../datos/repos', () => ({ crearMovimiento }));
vi.mock('../datos/useDatos', async () => { const f = await import('./fixture'); return { useDatos: () => f.datos }; });
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });

beforeEach(() => { crearMovimiento.mockReset().mockResolvedValue(undefined); localStorage.clear(); });
const abrir = (obj = 'o1') => render(<MemoryRouter initialEntries={[`/nuevo/aporte?objetivo=${obj}`]}><FormAporte /></MemoryRouter>);
const enviar = () => userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

test('retiro mayor al saldo del objetivo se rechaza', async () => {
  abrir();
  await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'retiro');
  await userEvent.type(screen.getByLabelText('Monto'), '460001');
  await enviar();
  expect(screen.getByText('No hay tanto en este objetivo')).toBeInTheDocument();
  expect(crearMovimiento).not.toHaveBeenCalled();
});

test('asignar más de lo sin asignar se rechaza', async () => {
  abrir();
  await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'asignacion');
  await userEvent.type(screen.getByLabelText('Monto'), '10001');
  await enviar();
  expect(screen.getByText('Esa cuenta tiene ₲ 10.000 sin asignar')).toBeInTheDocument();
  expect(crearMovimiento).not.toHaveBeenCalled();
});

test.each(['', '0', '-5', 'abc'])('monto inválido "%s" no envía', async (txt) => {
  abrir();
  if (txt) await userEvent.type(screen.getByLabelText('Monto'), txt);
  await enviar();
  expect(crearMovimiento).not.toHaveBeenCalled();
});

test('aporte válido con montos con puntos', async () => {
  abrir();
  await userEvent.type(screen.getByLabelText('Monto'), '1.250.000');
  await enviar();
  expect(crearMovimiento).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'aporte', monto: 1250000, objetivo_id: 'o1', persona: 'u1', cuenta_id: 'c1' }));
});

test('cuentas ofrecidas: conjunto solo visibles; personal solo mías', () => {
  const { unmount } = abrir('o1');
  expect(screen.queryByRole('option', { name: /Visión/ })).toBeNull();
  expect(screen.getByRole('option', { name: /Ueno/ })).toBeInTheDocument();
  unmount();
  abrir('o2');
  expect(screen.getByRole('option', { name: /Visión/ })).toBeInTheDocument();
  expect(screen.queryByRole('option', { name: /Ueno/ })).toBeNull();
});

test('retiro mayor a lo que el objetivo tiene en la cuenta elegida se rechaza', async () => {
  abrir();
  await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'retiro');
  await userEvent.selectOptions(screen.getByLabelText('Cuenta'), 'c2');
  await userEvent.type(screen.getByLabelText('Monto'), '200001');
  await enviar();
  expect(screen.getByText('Ese objetivo no tiene tanto en esa cuenta')).toBeInTheDocument();
  expect(crearMovimiento).not.toHaveBeenCalled();
});
