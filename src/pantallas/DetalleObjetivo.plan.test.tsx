import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DetalleObjetivo from './DetalleObjetivo';

const { guardarObjetivo, estado } = vi.hoisted(() => ({ guardarObjetivo: vi.fn(), estado: { fecha: null as string | null } }));
vi.mock('../datos/repos', () => ({ borrarMovimiento: vi.fn(), guardarObjetivo }));
vi.mock('../datos/useDatos', async () => {
  const f = await import('./fixture');
  return { useDatos: () => ({ ...f.datos, objetivos: f.objetivos.map((o) => (o.id === 'o1' ? { ...o, fecha_meta: estado.fecha } : o)) }) };
});
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });

beforeEach(() => {
  guardarObjetivo.mockReset().mockResolvedValue(undefined);
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 15));
});
afterEach(() => vi.useRealTimers());

const abrir = () => render(
  <MemoryRouter initialEntries={['/objetivos/o1']}>
    <Routes><Route path="/objetivos/:id" element={<DetalleObjetivo />} /></Routes>
  </MemoryRouter>,
);
const usuario = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

test('sin plan ofrece armarlo eligiendo en cuántos meses', async () => {
  estado.fecha = null;
  abrir();
  expect(screen.getByRole('heading', { name: 'Plan de cuotas' })).toBeInTheDocument();
  await usuario().type(screen.getByLabelText('¿En cuántos meses lo quieren juntar?'), '6');
  await usuario().click(screen.getByRole('button', { name: 'Armar plan de cuotas' }));
  expect(guardarObjetivo).toHaveBeenCalledWith(expect.objectContaining({ id: 'o1', fecha_meta: '2027-05-31' }));
});

test('meses vacíos o en cero no arman el plan', async () => {
  estado.fecha = null;
  abrir();
  await usuario().click(screen.getByRole('button', { name: 'Armar plan de cuotas' }));
  expect(guardarObjetivo).not.toHaveBeenCalled();
  expect(screen.getByRole('alert')).toHaveTextContent('Escribí cuántos meses');
});

test('con plan muestra la cuota mensual, lo del mes y la parte de cada uno', () => {
  estado.fecha = '2027-05-31';
  abrir();
  expect(screen.getByText('₲ 90.000')).toBeInTheDocument();
  expect(screen.getByText(/por mes durante 6 meses/)).toBeInTheDocument();
  expect(screen.getByText('Si la parten en dos: ₲ 45.000 cada uno')).toBeInTheDocument();
  expect(screen.getByText('Este mes llevan ₲ 0 de ₲ 90.000')).toBeInTheDocument();
  expect(screen.getByText('Les faltan ₲ 90.000 para cumplir la cuota del mes')).toBeInTheDocument();
});

test('se puede quitar el plan', async () => {
  estado.fecha = '2027-05-31';
  abrir();
  await usuario().click(screen.getByRole('button', { name: 'Quitar plan' }));
  expect(guardarObjetivo).toHaveBeenCalledWith(expect.objectContaining({ id: 'o1', fecha_meta: null }));
});