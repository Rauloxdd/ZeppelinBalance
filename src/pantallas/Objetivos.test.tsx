import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Objetivos from './Objetivos';
import DetalleObjetivo from './DetalleObjetivo';

const { borrarMovimiento } = vi.hoisted(() => ({ borrarMovimiento: vi.fn() }));
vi.mock('../datos/repos', () => ({ borrarMovimiento, guardarObjetivo: vi.fn() }));
vi.mock('../datos/useDatos', async () => { const f = await import('./fixture'); return { useDatos: () => f.datos }; });
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 1)); });
afterEach(() => vi.useRealTimers());

test('lista solo las metas de los dos, con avance, y manda lo personal a Mi plata', () => {
  render(<MemoryRouter><Objetivos /></MemoryRouter>);
  expect(screen.getByText('Mudanza')).toBeInTheDocument();
  expect(screen.queryByText('Notebook')).toBeNull();
  expect(screen.queryByText('Míos')).toBeNull();
  expect(screen.getByText('46%')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Gastos de la casa' })).toHaveAttribute('href', '/gastos');
  expect(screen.getByRole('link', { name: 'Mi plata' })).toHaveAttribute('href', '/mi-plata');
});

function detalle() {
  render(
    <MemoryRouter initialEntries={['/objetivos/o1']}>
      <Routes><Route path="/objetivos/:id" element={<DetalleObjetivo />} /></Routes>
    </MemoryRouter>,
  );
}

test('detalle: falta, estimación, dónde está la plata e historial', () => {
  detalle();
  expect(screen.getByText('Faltan ₲ 540.000')).toBeInTheDocument();
  expect(screen.getByText(/A este ritmo llegan en abril de 2027/)).toBeInTheDocument();
  expect(screen.getByText(/Itaú · Caja · Raulo/)).toBeInTheDocument();
  expect(screen.getByText(/Ueno · Principal · Ana/)).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Borrar' })).toHaveLength(3); // solo lo que cargué yo
});

test('borrar llama al repo', async () => {
  borrarMovimiento.mockResolvedValue(undefined);
  detalle();
  await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(screen.getAllByRole('button', { name: 'Borrar' })[0]);
  expect(borrarMovimiento).toHaveBeenCalled();
});
